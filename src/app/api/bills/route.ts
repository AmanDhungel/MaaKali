import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import mongoose from "mongoose";
import { z } from "zod";
import connectionDB from "@/connectDB/connectionDB";
import Bill from "@/models/Bill";
import Customer from "@/models/Customer";
import Product from "@/models/Product";
import { getAdmin } from "@/lib/auth";
import { apiError, escapeRegex, readJson } from "@/lib/http";
import { BillInput } from "@/lib/validation";
import { errorResponse, HttpError, withTransaction } from "@/lib/db";
import { moveStock } from "@/lib/inventory";
import { billTotals, lineAmount, lineDiscount, paymentState, round2 } from "@/lib/billMath";
import { nextBillNumber } from "@/lib/billing";

const ListQuery = z.object({
  search: z.string().trim().max(100).default(""),
  status: z.enum(["all", "paid", "partial", "unpaid", "due", "cancelled"]).default("all"),
  customer: z.string().regex(/^[a-f0-9]{24}$/i).optional(),
  from: z.coerce.date().optional(),
  to: z.coerce.date().optional(),
  page: z.coerce.number().int().min(1).max(10_000).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(25),
});

export async function GET(req: Request) {
  const admin = await getAdmin();
  if ("response" in admin) return admin.response;
  const parsed = ListQuery.safeParse(Object.fromEntries(new URL(req.url).searchParams));
  if (!parsed.success) return apiError(400, "Invalid filters.");
  const { search, status, customer, from, to, page, limit } = parsed.data;

  const filter: Record<string, unknown> = {};
  if (status === "cancelled") filter.status = "cancelled";
  else if (status === "due") Object.assign(filter, { status: "issued", dueAmount: { $gt: 0 } });
  else if (status !== "all") Object.assign(filter, { status: "issued", paymentStatus: status });
  if (customer) filter.customer = new mongoose.Types.ObjectId(customer);
  if (from || to) {
    filter.billDate = {
      ...(from ? { $gte: from } : {}),
      // "to" is a date: include the whole day.
      ...(to ? { $lt: new Date(to.getTime() + 24 * 60 * 60 * 1000) } : {}),
    };
  }
  if (search) {
    const re = new RegExp(escapeRegex(search), "i");
    filter.$or = [{ billNumber: re }, { "customerSnapshot.name": re }, { "customerSnapshot.phone": re }];
  }

  try {
    await connectionDB();
    const [docs, total, sums] = await Promise.all([
      Bill.find(filter)
        .select("-payments -returns")
        .sort({ billDate: -1, createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(limit)
        .lean(),
      Bill.countDocuments(filter),
      Bill.aggregate([
        { $match: { ...filter, status: filter.status ?? "issued" } },
        {
          $group: {
            _id: null,
            total: { $sum: { $ifNull: ["$netTotal", "$total"] } },
            paid: { $sum: "$paidAmount" },
            due: { $sum: "$dueAmount" },
          },
        },
      ]),
    ]);
    return NextResponse.json({
      items: docs.map((b) => ({ ...b, itemCount: b.items?.length ?? 0, items: undefined })),
      total,
      page,
      pages: Math.max(1, Math.ceil(total / limit)),
      sums: sums[0] ?? { total: 0, paid: 0, due: 0 },
    });
  } catch (error) {
    return errorResponse(error, "bill list");
  }
}

/**
 * Issue a bill. In one transaction: resolve or create the customer, take
 * stock-linked items out of stock (refusing to oversell), allocate the
 * next bill number and save the bill with server-computed totals.
 */
export async function POST(req: Request) {
  const admin = await getAdmin();
  if ("response" in admin) return admin.response;
  const body = await readJson(req, BillInput, 200_000);
  if (!body.ok) return body.response;
  const input = body.data;

  try {
    const bill = await withTransaction(async (session) => {
      // Customer: existing, newly saved, or walk-in (snapshot only).
      let customerId: mongoose.Types.ObjectId | undefined;
      let snapshot = { ...input.customer };
      if (input.customerId) {
        const existing = await Customer.findById(input.customerId).session(session).lean<{
          _id: mongoose.Types.ObjectId;
          name: string;
          phone?: string;
          address?: string;
          pan?: string;
        }>();
        if (!existing) throw new HttpError(404, "Customer not found.");
        customerId = existing._id;
        snapshot = {
          name: existing.name,
          phone: existing.phone ?? "",
          address: existing.address ?? "",
          pan: existing.pan ?? "",
        };
      } else if (input.saveCustomer) {
        const [created] = await Customer.create([{ ...input.customer }], { session });
        customerId = created._id;
      }

      // Items: stock-linked lines use the product's current name and unit.
      const billId = new mongoose.Types.ObjectId();
      const billNumber = await nextBillNumber(session, input.billDate ?? new Date());
      const items = [];
      for (const line of input.items) {
        let name = line.name;
        let unit = line.unit;
        if (line.product) {
          const product = await Product.findById(line.product)
            .select("name unit")
            .session(session)
            .lean<{ name: string; unit?: string }>();
          if (!product) throw new HttpError(404, `"${line.name}" is no longer in the product list.`);
          name = product.name;
          unit = product.unit || unit;
          await moveStock(session, {
            productId: line.product,
            change: -line.quantity,
            reason: "sale",
            userId: admin.userId,
            bill: { id: String(billId), number: billNumber },
          });
        }
        items.push({
          product: line.product || undefined,
          name,
          unit,
          quantity: line.quantity,
          rate: round2(line.rate),
          discountPercent: line.discountPercent,
          discount: lineDiscount(line),
          amount: lineAmount(line),
        });
      }

      const totals = billTotals(items, input.discount, input.vatRate);
      if (totals.total <= 0) throw new HttpError(400, "The bill total must be more than zero.");
      if (input.payment.amount > totals.total + 0.001) {
        throw new HttpError(400, "Payment received is more than the bill total.");
      }
      const payments =
        input.payment.amount > 0
          ? [
              {
                amount: round2(input.payment.amount),
                method: input.payment.method,
                receivedBy: admin.userId,
                receipt: new mongoose.Types.ObjectId(),
              },
            ]
          : [];

      const [saved] = await Bill.create(
        [
          {
            _id: billId,
            billNumber,
            billDate: input.billDate ?? new Date(),
            customer: customerId,
            customerSnapshot: snapshot,
            items,
            ...totals,
            vatRate: input.vatRate,
            netTotal: totals.total,
            returnedAmount: 0,
            refundedAmount: 0,
            payments,
            ...paymentState(totals.total, input.payment.amount),
            notes: input.notes,
            createdBy: admin.userId,
          },
        ],
        { session }
      );
      return saved.toObject();
    });
    // Stock changed: refresh product availability shown on the website.
    if (input.items.some((i) => i.product)) revalidatePath("/", "layout");
    return NextResponse.json(bill, { status: 201 });
  } catch (error) {
    return errorResponse(error, "bill create");
  }
}
