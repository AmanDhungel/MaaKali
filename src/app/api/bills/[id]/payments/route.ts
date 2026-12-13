import { NextResponse } from "next/server";
import Bill from "@/models/Bill";
import { getAdmin } from "@/lib/auth";
import { invalidId, isObjectId, readJson } from "@/lib/http";
import { PaymentInput } from "@/lib/validation";
import { errorResponse, HttpError, withTransaction } from "@/lib/db";
import { paymentState, round2 } from "@/lib/billMath";

/** Record a payment against a bill's outstanding amount. */
export async function POST(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const admin = await getAdmin();
  if ("response" in admin) return admin.response;
  const { id } = await params;
  if (!isObjectId(id)) return invalidId();
  const body = await readJson(req, PaymentInput, 2_000);
  if (!body.ok) return body.response;
  const { amount, method, date, note } = body.data;

  try {
    const bill = await withTransaction(async (session) => {
      const doc = await Bill.findById(id).session(session);
      if (!doc) throw new HttpError(404, "Bill not found.");
      if (doc.status !== "issued") throw new HttpError(400, "Payments can't be added to a cancelled bill.");
      if (amount > doc.dueAmount + 0.001) {
        throw new HttpError(400, `Only Rs. ${doc.dueAmount.toFixed(2)} is due on this bill.`);
      }
      doc.payments.push({ amount: round2(amount), method, date: date ?? new Date(), note, receivedBy: admin.userId });
      Object.assign(doc, paymentState(doc.total, doc.paidAmount + amount));
      await doc.save({ session });
      return doc.toObject();
    });
    return NextResponse.json(bill);
  } catch (error) {
    return errorResponse(error, "bill payment");
  }
}
