// Server-side billing helpers.
import type { ClientSession } from "mongoose";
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
