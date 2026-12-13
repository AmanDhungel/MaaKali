// Server-side billing helpers.
import type { ClientSession, Types } from "mongoose";
import { paymentState, round2 } from "@/lib/billMath";
import Counter from "@/models/Counter";

// Nepal Standard Time is UTC+5:45. Servers run in UTC, so "today" and the
// bill-number year are computed in Nepal time.
const NPT_OFFSET_MS = (5 * 60 + 45) * 60 * 1000;

export function nepalDayStart(date = new Date()) {
  const local = new Date(date.getTime() + NPT_OFFSET_MS);
  local.setUTCHours(0, 0, 0, 0);
  return new Date(local.getTime() - NPT_OFFSET_MS);
}

export function nepalMonthStart(date = new Date()) {
  const local = new Date(date.getTime() + NPT_OFFSET_MS);
  local.setUTCDate(1);
  local.setUTCHours(0, 0, 0, 0);
  return new Date(local.getTime() - NPT_OFFSET_MS);
}

export function nepalYear(date = new Date()) {
  return new Date(date.getTime() + NPT_OFFSET_MS).getUTCFullYear();
}

/** Next bill number for the year, e.g. MK-2026-0007. Atomic within the transaction. */
export async function nextBillNumber(session: ClientSession, date = new Date()) {
  const year = nepalYear(date);
  const counter = await Counter.findOneAndUpdate(
    { _id: `bill-${year}` },
    { $inc: { seq: 1 } },
    { upsert: true, returnDocument: "after", session }
  ).lean<{ seq: number }>();
  return `MK-${year}-${String(counter!.seq).padStart(4, "0")}`;
}

/* --------------------------------------------- payments, returns, totals */


interface BillMoney {
  total: number;
  payments: { amount: number }[];
  returns?: { total: number; refundAmount?: number }[];
  returnedAmount?: number;
  refundedAmount?: number;
  netTotal?: number;
  paidAmount: number;
  dueAmount: number;
  paymentStatus: string;
}

/**
 * Recompute a bill's money fields from its items' total, payments and
 * returns: net total = total - returns; paid = payments - refunds;
 * due = net total - paid. Used after every payment and return.
 */
export function recomputeBill(bill: BillMoney) {
  const returned = round2((bill.returns ?? []).reduce((s, r) => s + r.total, 0));
  const refunded = round2((bill.returns ?? []).reduce((s, r) => s + (r.refundAmount ?? 0), 0));
  const netTotal = round2(bill.total - returned);
  const paid = round2(bill.payments.reduce((s, p) => s + p.amount, 0) - refunded);
  Object.assign(bill, { returnedAmount: returned, refundedAmount: refunded, netTotal, ...paymentState(netTotal, paid) });
}

/** Add a payment to a bill (must not exceed what is due) and recompute. */
export function addPayment(
  bill: BillMoney & { payments: { push: (p: object) => unknown } },
  payment: { amount: number; method: string; date?: Date; note?: string; receipt: Types.ObjectId; receivedBy?: string }
) {
  bill.payments.push({ ...payment, amount: round2(payment.amount), date: payment.date ?? new Date() });
  recomputeBill(bill);
}
