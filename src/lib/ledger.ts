// Customer ledger: bills, payments, returns and a running-balance statement.
import { round2 } from "@/lib/billMath";

interface LedgerBill {
  _id: { toString(): string };
  billNumber: string;
  billDate: Date;
  createdAt?: Date;
  status: "issued" | "cancelled";
  paymentStatus: string;
  items?: unknown[];
  total: number;
  netTotal?: number;
  returnedAmount?: number;
  paidAmount: number;
  dueAmount: number;
  payments?: { _id: { toString(): string }; amount: number; method: string; date: Date; note?: string; receipt?: { toString(): string } }[];
  returns?: {
    _id: { toString(): string };
    date: Date;
    items: { name: string; unit?: string; quantity: number; unitPrice: number; amount: number }[];
    total: number;
    refundAmount?: number;
    refundMethod?: string;
    note?: string;
  }[];
}

export function buildLedger(bills: LedgerBill[]) {
  const sorted = [...bills].sort(
    (a, b) => +new Date(a.billDate) - +new Date(b.billDate) || +new Date(a.createdAt ?? 0) - +new Date(b.createdAt ?? 0)
  );

  // One row per payment: parts of a general payment share a receipt id.
  const paymentGroups = new Map<
    string,
    { id: string; date: Date; amount: number; method: string; note: string; bills: { billId: string; billNumber: string; amount: number; cancelled: boolean }[] }
  >();
  const returns: {
    id: string;
    date: Date;
    billId: string;
    billNumber: string;
    items: NonNullable<LedgerBill["returns"]>[number]["items"];
    total: number;
    refundAmount: number;
    refundMethod?: string;
    note: string;
    cancelled: boolean;
  }[] = [];

  for (const bill of sorted) {
    const cancelled = bill.status === "cancelled";
    for (const p of bill.payments ?? []) {
      const key = (p.receipt ?? p._id).toString();
      const group = paymentGroups.get(key) ?? {
        id: key,
        date: p.date,
        amount: 0,
        method: p.method,
        note: p.note ?? "",
        bills: [],
      };
      group.amount = round2(group.amount + p.amount);
      group.bills.push({ billId: bill._id.toString(), billNumber: bill.billNumber, amount: p.amount, cancelled });
      paymentGroups.set(key, group);
    }
    for (const r of bill.returns ?? []) {
      returns.push({
        id: r._id.toString(),
        date: r.date,
        billId: bill._id.toString(),
        billNumber: bill.billNumber,
        items: r.items,
        total: r.total,
        refundAmount: r.refundAmount ?? 0,
        refundMethod: r.refundMethod,
        note: r.note ?? "",
        cancelled,
      });
    }
  }
  const payments = [...paymentGroups.values()].sort((a, b) => +new Date(b.date) - +new Date(a.date));

  // Statement: what the customer owes over time. Cancelled bills (and
  // their payments and returns) don't count.
  type Entry = { date: Date; order: number; type: "bill" | "payment" | "return" | "refund"; ref: string; billId?: string; description: string; debit: number; credit: number };
  const entries: Entry[] = [];
  for (const bill of sorted) {
    if (bill.status === "cancelled") continue;
    entries.push({
      date: bill.billDate,
      order: 0,
      type: "bill",
      ref: bill.billNumber,
      billId: bill._id.toString(),
      description: `Bill ${bill.billNumber} (${bill.items?.length ?? 0} item${bill.items?.length === 1 ? "" : "s"})`,
      debit: bill.total,
      credit: 0,
    });
    for (const r of bill.returns ?? []) {
      entries.push({
        date: r.date,
        order: 2,
        type: "return",
        ref: bill.billNumber,
        billId: bill._id.toString(),
        description: `Return on ${bill.billNumber}: ${r.items.map((i) => `${i.quantity} ${i.unit ?? ""} ${i.name}`.replace(/\s+/g, " ")).join(", ")}`,
        debit: 0,
        credit: r.total,
      });
      if (r.refundAmount) {
        entries.push({
          date: r.date,
          order: 3,
          type: "refund",
          ref: bill.billNumber,
          billId: bill._id.toString(),
          description: `Refund paid on ${bill.billNumber}`,
          debit: r.refundAmount,
          credit: 0,
        });
      }
    }
  }
  for (const p of payments) {
    const live = p.bills.filter((b) => !b.cancelled);
    const amount = round2(live.reduce((s, b) => s + b.amount, 0));
    if (amount <= 0) continue;
    entries.push({
      date: p.date,
      order: 1,
      type: "payment",
      ref: live.map((b) => b.billNumber).join(", "),
      description: live.length > 1 ? `Payment for ${live.length} bills` : `Payment for ${live[0].billNumber}`,
      debit: 0,
      credit: amount,
    });
  }
  entries.sort((a, b) => +new Date(a.date) - +new Date(b.date) || a.order - b.order);
  let balance = 0;
  const statement = entries.map((e) => {
    balance = round2(balance + e.debit - e.credit);
    return { ...e, balance };
  });

  const issued = sorted.filter((b) => b.status === "issued");
  const stats = {
    bills: issued.length,
    billed: round2(issued.reduce((s, b) => s + (b.netTotal ?? b.total), 0)),
    received: round2(issued.reduce((s, b) => s + b.paidAmount, 0)),
    returned: round2(issued.reduce((s, b) => s + (b.returnedAmount ?? 0), 0)),
    due: round2(issued.reduce((s, b) => s + b.dueAmount, 0)),
  };

  const billRows = [...sorted].reverse().map((b) => ({
    _id: b._id.toString(),
    billNumber: b.billNumber,
    billDate: b.billDate,
    status: b.status,
    paymentStatus: b.paymentStatus,
    itemCount: b.items?.length ?? 0,
    total: b.total,
    returnedAmount: b.returnedAmount ?? 0,
    netTotal: b.netTotal ?? b.total,
    paidAmount: b.paidAmount,
    dueAmount: b.dueAmount,
  }));

  returns.sort((a, b) => +new Date(b.date) - +new Date(a.date));
  return { stats, bills: billRows, payments, returns, statement };
}
