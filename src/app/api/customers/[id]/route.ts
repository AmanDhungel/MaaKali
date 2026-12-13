import { NextResponse } from "next/server";
import mongoose from "mongoose";
import connectionDB from "@/connectDB/connectionDB";
import Customer from "@/models/Customer";
import Bill from "@/models/Bill";
import { requireAdmin } from "@/lib/auth";
import { apiError, invalidId, isObjectId, notFound, readJson } from "@/lib/http";
import { CustomerInput } from "@/lib/validation";
import { errorResponse } from "@/lib/db";
import { customerStats } from "@/lib/customers";

type Params = { params: Promise<{ id: string }> };

/** Customer with their bills and totals. */
export async function GET(_req: Request, { params }: Params) {
  const denied = await requireAdmin();
  if (denied) return denied;
  const { id } = await params;
  if (!isObjectId(id)) return invalidId();
  try {
    await connectionDB();
    const customer = await Customer.findById(id).lean();
    if (!customer) return notFound("Customer");
    const [bills, stats] = await Promise.all([
      Bill.find({ customer: id })
        .select("billNumber billDate total paidAmount dueAmount paymentStatus status items")
        .sort({ billDate: -1 })
        .limit(200)
        .lean(),
      customerStats([new mongoose.Types.ObjectId(id)]),
    ]);
    return NextResponse.json({
      customer,
      stats: stats.get(id) ?? { bills: 0, billed: 0, due: 0 },
      bills: bills.map((b) => ({ ...b, itemCount: b.items?.length ?? 0, items: undefined })),
    });
  } catch (error) {
    return errorResponse(error, "customer get");
  }
}

export async function PATCH(req: Request, { params }: Params) {
  const denied = await requireAdmin();
  if (denied) return denied;
  const { id } = await params;
  if (!isObjectId(id)) return invalidId();
  const body = await readJson(req, CustomerInput, 5_000);
  if (!body.ok) return body.response;
  try {
    await connectionDB();
    const updated = await Customer.findByIdAndUpdate(id, body.data, {
      returnDocument: "after",
      runValidators: true,
    }).lean();
    if (!updated) return notFound("Customer");
    return NextResponse.json(updated);
  } catch (error) {
    return errorResponse(error, "customer update");
  }
}

/** Only customers without bills can be deleted, so bill history stays intact. */
export async function DELETE(_req: Request, { params }: Params) {
  const denied = await requireAdmin();
  if (denied) return denied;
  const { id } = await params;
  if (!isObjectId(id)) return invalidId();
  try {
    await connectionDB();
    if (await Bill.exists({ customer: id })) {
      return apiError(409, "This customer has bills, so they can't be deleted.");
    }
    const deleted = await Customer.findByIdAndDelete(id).lean();
    if (!deleted) return notFound("Customer");
    return NextResponse.json({ message: "Customer deleted" });
  } catch (error) {
    return errorResponse(error, "customer delete");
  }
}
