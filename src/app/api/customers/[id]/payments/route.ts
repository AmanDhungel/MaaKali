import { NextResponse } from "next/server";
import mongoose from "mongoose";
import Bill from "@/models/Bill";
import Customer from "@/models/Customer";
import { getAdmin } from "@/lib/auth";
import { invalidId, isObjectId, readJson } from "@/lib/http";
import { CustomerPaymentInput } from "@/lib/validation";
import { errorResponse, HttpError, withTransaction } from "@/lib/db";
import { addPayment } from "@/lib/billing";
import { round2 } from "@/lib/billMath";
import { formatMoney } from "@/lib/format";

/**
 * Record money received from a customer, either against one of their bills
 * or as a general payment applied to their oldest unpaid bills first. All
 * parts share one receipt id, so the ledger shows a single payment.
 */
export async function POST(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const admin = await getAdmin();
  if ("response" in admin) return admin.response;
  const { id } = await params;
  if (!isObjectId(id)) return invalidId();
  const body = await readJson(req, CustomerPaymentInput, 2_000);
  if (!body.ok) return body.response;
  const { amount, method, billId, date, note } = body.data;

  try {
    const result = await withTransaction(async (session) => {
      const customer = await Customer.findById(id).select("name").session(session).lean<{ name: string }>();
      if (!customer) throw new HttpError(404, "Customer not found.");
      const receipt = new mongoose.Types.ObjectId();
      const applied: { billId: string; billNumber: string; amount: number }[] = [];

      const bills = billId
        ? await Bill.find({ _id: billId, customer: id }).session(session)
        : await Bill.find({ customer: id, status: "issued", dueAmount: { $gt: 0 } })
            .sort({ billDate: 1, createdAt: 1 })
            .session(session);

      if (billId) {
        const bill = bills[0];
        if (!bill) throw new HttpError(404, "That bill doesn't belong to this customer.");
        if (bill.status !== "issued") throw new HttpError(400, "Payments can't be added to a cancelled bill.");
        if (amount > bill.dueAmount + 0.001) {
          throw new HttpError(400, `Only ${formatMoney(bill.dueAmount)} is due on ${bill.billNumber}.`);
        }
      } else {
        const owed = round2(bills.reduce((s, b) => s + b.dueAmount, 0));
        if (owed <= 0) throw new HttpError(400, `${customer.name} has nothing to pay.`);
        if (amount > owed + 0.001) {
          throw new HttpError(400, `${customer.name} owes ${formatMoney(owed)} in total.`);
        }
      }

      let remaining = round2(amount);
      for (const bill of bills) {
        if (remaining <= 0) break;
        const part = round2(Math.min(remaining, bill.dueAmount));
        if (part <= 0) continue;
        addPayment(bill, { amount: part, method, date, note, receipt, receivedBy: admin.userId });
        await bill.save({ session });
        applied.push({ billId: String(bill._id), billNumber: bill.billNumber, amount: part });
        remaining = round2(remaining - part);
      }
      return { receipt: String(receipt), amount: round2(amount), applied };
    });
    return NextResponse.json(result, { status: 201 });
  } catch (error) {
    return errorResponse(error, "customer payment");
  }
}
