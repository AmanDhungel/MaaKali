import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import Bill from "@/models/Bill";
import Product from "@/models/Product";
import { getAdmin } from "@/lib/auth";
import { invalidId, isObjectId, readJson } from "@/lib/http";
import { ReturnInput } from "@/lib/validation";
import { errorResponse, HttpError, withTransaction } from "@/lib/db";
import { moveStock } from "@/lib/inventory";
import { recomputeBill } from "@/lib/billing";
import { returnValue, returnedQuantity, round2 } from "@/lib/billMath";

interface BillItemDoc {
  product?: { toString(): string };
  name: string;
  unit?: string;
  quantity: number;
  amount: number;
}

/**
 * Take back items sold on this bill, valued at this bill's prices (not
 * today's). In one transaction: check nothing is returned twice, put
 * stock-linked items back into stock, record the return (and any refund
 * owed because the customer had paid more than the new total), and
 * recompute the bill's net total and amount due.
 */
export async function POST(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const admin = await getAdmin();
  if ("response" in admin) return admin.response;
  const { id } = await params;
  if (!isObjectId(id)) return invalidId();
  const body = await readJson(req, ReturnInput, 20_000);
  if (!body.ok) return body.response;
  const input = body.data;

  try {
    const result = await withTransaction(async (session) => {
      const doc = await Bill.findById(id).session(session);
      if (!doc) throw new HttpError(404, "Bill not found.");
      if (doc.status !== "issued") throw new HttpError(400, "Items can't be returned on a cancelled bill.");
      const items = doc.items as BillItemDoc[];
      const plain = doc.toObject();

      // Merge repeated lines and check each against what is left to return.
      const picks = new Map<number, number>();
      for (const p of input.items) picks.set(p.index, round2((picks.get(p.index) ?? 0) + p.quantity));
      for (const [index, quantity] of picks) {
        const item = items[index];
        if (!item) throw new HttpError(400, "That item is not on this bill.");
        const left = round2(item.quantity - returnedQuantity(plain, index));
        if (quantity > left + 1e-9) {
          throw new HttpError(409, `Only ${left} ${item.unit || "pcs"} of "${item.name}" can still be returned.`);
        }
      }

      const value = returnValue(
        { ...plain, netTotal: plain.netTotal ?? plain.total },
        [...picks].map(([index, quantity]) => ({ index, quantity }))
      );
      const netBefore = round2(plain.netTotal ?? plain.total);
      const paidBefore = round2(plain.paidAmount ?? 0);
      // No customer credit is kept: anything paid above the new total is refunded.
      const refundAmount = Math.max(0, round2(paidBefore - (netBefore - value.total)));

      for (const line of value.lines) {
        const item = items[line.index];
        if (!item.product) continue;
        if (!(await Product.exists({ _id: item.product }).session(session))) continue;
        await moveStock(session, {
          productId: item.product.toString(),
          change: line.quantity,
          reason: "return",
          userId: admin.userId,
          note: input.note || `Returned on ${doc.billNumber}`,
          bill: { id, number: doc.billNumber },
        });
      }

      doc.returns.push({
        date: input.date ?? new Date(),
        items: value.lines.map((line) => {
          const item = items[line.index];
          return {
            index: line.index,
            product: item.product,
            name: item.name,
            unit: item.unit,
            quantity: line.quantity,
            unitPrice: round2(item.amount / item.quantity),
            amount: line.amount,
          };
        }),
        subtotal: value.subtotal,
        discount: value.discount,
        vatAmount: value.vatAmount,
        total: value.total,
        refundAmount,
        refundMethod: input.refundMethod,
        note: input.note,
        createdBy: admin.userId,
      });
      recomputeBill(doc);
      await doc.save({ session });
      return { bill: doc.toObject(), returnTotal: value.total, refundAmount, stockChanged: value.lines.some((l) => items[l.index].product) };
    });
    if (result.stockChanged) revalidatePath("/", "layout");
    return NextResponse.json(result, { status: 201 });
  } catch (error) {
    return errorResponse(error, "bill return");
  }
}
