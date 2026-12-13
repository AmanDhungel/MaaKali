// Bill arithmetic, shared by the bill editor (live totals) and the server
// (which always recomputes and never trusts totals sent by the browser).

export const VAT_RATE = 13;

export const round2 = (n: number) => Math.round((n + Number.EPSILON) * 100) / 100;

export interface LineInput {
  quantity: number;
  rate: number;
  /** Line discount as a percentage of quantity × rate (0–100). */
  discountPercent?: number;
}

/** Rupee value of a line's percentage discount. */
export function lineDiscount(line: LineInput) {
  const pct = Math.min(100, Math.max(0, line.discountPercent ?? 0));
  return round2((line.quantity * line.rate * pct) / 100);
}

export function lineAmount(line: LineInput) {
  return Math.max(0, round2(line.quantity * line.rate - lineDiscount(line)));
}

export function billTotals(lines: LineInput[], billDiscount: number, vatRate: number) {
  const subtotal = round2(lines.reduce((sum, l) => sum + lineAmount(l), 0));
  const discount = Math.min(round2(Math.max(0, billDiscount)), subtotal);
  const taxableAmount = round2(subtotal - discount);
  const vatAmount = round2((taxableAmount * vatRate) / 100);
  const total = round2(taxableAmount + vatAmount);
  return { subtotal, discount, taxableAmount, vatAmount, total };
}

export function paymentState(total: number, paid: number) {
  const paidAmount = round2(paid);
  const dueAmount = Math.max(0, round2(total - paidAmount));
  const paymentStatus = dueAmount <= 0 ? "paid" : paidAmount > 0 ? "partial" : "unpaid";
  return { paidAmount, dueAmount, paymentStatus } as const;
}

const ONES = [
  "", "One", "Two", "Three", "Four", "Five", "Six", "Seven", "Eight", "Nine", "Ten",
  "Eleven", "Twelve", "Thirteen", "Fourteen", "Fifteen", "Sixteen", "Seventeen", "Eighteen", "Nineteen",
];
const TENS = ["", "", "Twenty", "Thirty", "Forty", "Fifty", "Sixty", "Seventy", "Eighty", "Ninety"];

function belowHundred(n: number) {
  return n < 20 ? ONES[n] : `${TENS[Math.floor(n / 10)]}${n % 10 ? ` ${ONES[n % 10]}` : ""}`;
}
function belowThousand(n: number) {
  const h = Math.floor(n / 100);
  const rest = n % 100;
  return [h ? `${ONES[h]} Hundred` : "", rest ? belowHundred(rest) : ""].filter(Boolean).join(" ");
}

/** Amount in words with lakh/crore grouping, e.g. "Rupees One Lakh Five Only". */
export function amountInWords(amount: number) {
  const rupees = Math.floor(amount);
  const paisa = Math.round((amount - rupees) * 100);
  const parts: string[] = [];
  let n = rupees;
  const crore = Math.floor(n / 10_000_000);
  n %= 10_000_000;
  const lakh = Math.floor(n / 100_000);
  n %= 100_000;
  const thousand = Math.floor(n / 1000);
  n %= 1000;
  if (crore) parts.push(`${belowThousand(crore)} Crore`);
  if (lakh) parts.push(`${belowHundred(lakh)} Lakh`);
  if (thousand) parts.push(`${belowHundred(thousand)} Thousand`);
  if (n) parts.push(belowThousand(n));
  const words = parts.join(" ") || "Zero";
  return `Rupees ${words}${paisa ? ` and ${belowHundred(paisa)} Paisa` : ""} Only`;
}

/* ---------------------------------------------------------------- returns */

export interface ReturnableBill {
  items: { amount: number; quantity: number }[];
  subtotal: number;
  discount: number;
  vatRate: number;
  total: number;
  netTotal?: number;
  returns?: { items: { index: number; quantity: number }[] }[];
}

/** Quantity of bill line `index` already returned. */
export function returnedQuantity(bill: Pick<ReturnableBill, "returns">, index: number) {
  return round2(
    (bill.returns ?? []).reduce(
      (sum, r) => sum + r.items.filter((i) => i.index === index).reduce((s, i) => s + i.quantity, 0),
      0
    )
  );
}

/**
 * Value of returning `picks` from a bill, at the bill's own prices: each
 * line's price after its line discount, less its share of the bill
 * discount, plus VAT at the bill's rate. When a return empties the bill,
 * the total is the bill's remaining net total so rounding never leaves a
 * few paisa behind.
 */
export function returnValue(bill: ReturnableBill, picks: { index: number; quantity: number }[]) {
  const lines = picks
    .filter((p) => p.quantity > 0)
    .map((p) => {
      const item = bill.items[p.index];
      return { index: p.index, quantity: p.quantity, amount: round2((item.amount * p.quantity) / item.quantity) };
    });
  const subtotal = round2(lines.reduce((s, l) => s + l.amount, 0));
  const discount = bill.subtotal > 0 ? round2((subtotal * bill.discount) / bill.subtotal) : 0;
  const taxable = round2(subtotal - discount);
  const vatAmount = round2((taxable * bill.vatRate) / 100);
  let total = round2(taxable + vatAmount);

  const emptiesBill = bill.items.every((item, index) => {
    const picked = picks.find((p) => p.index === index)?.quantity ?? 0;
    return returnedQuantity(bill, index) + picked >= item.quantity - 1e-9;
  });
  if (emptiesBill) total = round2(bill.netTotal ?? bill.total);
  return { lines, subtotal, discount, vatAmount, total };
}
