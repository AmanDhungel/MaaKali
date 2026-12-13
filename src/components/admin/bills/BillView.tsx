"use client";
import Link from "next/link";
import { useState } from "react";
import { useParams } from "next/navigation";
import { toast } from "react-toastify";
import { Loader2 } from "lucide-react";
import { ArrowLeft, Copy, DollarSign, Printer, XCircle } from "react-feather";
import { BillStatusBadge } from "./BillStatus";
import { Field, Modal, PageLoader, buttonClass, inputClass } from "@/components/admin/ui";
import { useAddPayment, useBill, useCancelBill } from "@/services/bill.services";
import { amountInWords } from "@/lib/billMath";
import { formatDate, formatDateTime, formatMoney, formatNumber } from "@/lib/format";
import { errorMessage } from "@/helper/errorMessage";
import { BUSINESS, SITE_NAME } from "@/lib/seo";
import { PAYMENT_METHOD_LABELS } from "@/types/billing.types";

export default function BillView() {
  const { id } = useParams<{ id: string }>();
  const { data: bill, isLoading } = useBill(id);
  const addPayment = useAddPayment(id);
  const cancelBill = useCancelBill(id);
  const [payOpen, setPayOpen] = useState(false);
  const [cancelOpen, setCancelOpen] = useState(false);
  const [amount, setAmount] = useState("");
  const [method, setMethod] = useState("cash");
  const [note, setNote] = useState("");
  const [reason, setReason] = useState("");

  if (isLoading || !bill) return <PageLoader />;
  const cancelled = bill.status === "cancelled";
  const isVatBill = bill.vatRate > 0;

  return (
    <div>
      {/* Actions (not printed) */}
      <div className="no-print flex flex-wrap items-center justify-between gap-3 mb-6">
        <div className="flex items-center gap-3">
          <Link href="/admin/bills" className={buttonClass.small}>
            <ArrowLeft className="h-3.5 w-3.5" /> Bills
          </Link>
          <h1 className="text-[22px] font-black">{bill.billNumber}</h1>
          <BillStatusBadge status={bill.status} paymentStatus={bill.paymentStatus} />
        </div>
        <div className="flex flex-wrap gap-2">
          <button type="button" onClick={() => window.print()} className={buttonClass.primary}>
            <Printer className="h-4 w-4" /> Print
          </button>
          {!cancelled && bill.dueAmount > 0 && (
            <button
              type="button"
              onClick={() => {
                setAmount(String(bill.dueAmount));
                setPayOpen(true);
              }}
              className={buttonClass.secondary}
            >
              <DollarSign className="h-4 w-4" /> Record payment
            </button>
          )}
          <Link href={`/admin/bills/new?duplicate=${bill._id}`} className={buttonClass.secondary}>
            <Copy className="h-4 w-4" /> Duplicate
          </Link>
          {!cancelled && (
            <button type="button" onClick={() => setCancelOpen(true)} className={buttonClass.ghostDanger}>
              <XCircle className="h-3.5 w-3.5" /> Cancel bill
            </button>
          )}
        </div>
      </div>

      {cancelled && (
        <div className="no-print bg-[#FDE7E7] border border-red-200 text-[#B42318] p-4 mb-6 text-sm">
          Cancelled on {formatDateTime(bill.cancelledAt)}. Reason: {bill.cancelReason}. Stock from this bill was put back.
          {bill.paidAmount > 0 && ` ${formatMoney(bill.paidAmount)} had been received; refund it if needed.`}
        </div>
      )}

      {/* Printable bill */}
      <article className="relative bg-white border border-border-light print:border-0 max-w-[820px] mx-auto p-8 md:p-10 print:p-0 text-[13.5px] text-ink">
        {cancelled && (
          <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
            <span className="text-[90px] font-black text-red-600/12 -rotate-12 tracking-widest">CANCELLED</span>
          </div>
        )}

        <header className="flex flex-wrap justify-between gap-6 border-b-2 border-ink pb-5">
          <div>
            <div className="text-[22px] font-black leading-tight">{SITE_NAME}</div>
            <div className="text-body-muted">National Home Decor</div>
            <div className="mt-2 leading-relaxed">
              {BUSINESS.addressLine}
              <br />
              {BUSINESS.telephoneDisplay} · {BUSINESS.mobileDisplay}
              <br />
              {BUSINESS.email}
              {BUSINESS.pan && (
                <>
                  <br />
                  PAN / VAT: {BUSINESS.pan}
                </>
              )}
            </div>
          </div>
          <div className="text-right">
            <div className="text-[20px] font-black tracking-wide">{isVatBill ? "INVOICE" : "BILL"}</div>
            <div className="mt-2">
              <span className="text-body-muted">No.</span> <strong>{bill.billNumber}</strong>
            </div>
            <div>
              <span className="text-body-muted">Date</span> {formatDate(bill.billDate)}
            </div>
          </div>
        </header>

        <section className="py-5 border-b border-border-light">
          <div className="text-[11px] font-bold tracking-[.1em] text-body-muted uppercase mb-1">Bill to</div>
          <div className="font-bold text-[15px]">{bill.customerSnapshot.name}</div>
          <div className="text-body-muted">
            {[bill.customerSnapshot.phone, bill.customerSnapshot.address].filter(Boolean).join(" · ")}
          </div>
          {bill.customerSnapshot.pan && <div className="text-body-muted">PAN / VAT: {bill.customerSnapshot.pan}</div>}
        </section>

        <table className="w-full mt-5">
          <thead>
            <tr className="border-b border-ink text-left text-[11px] uppercase tracking-[.06em]">
              <th className="py-2 pr-2 w-8">#</th>
              <th className="py-2 pr-2">Item</th>
              <th className="py-2 px-2 text-right">Qty</th>
              <th className="py-2 px-2 text-right">Rate</th>
              <th className="py-2 px-2 text-right">Disc.</th>
              <th className="py-2 pl-2 text-right">Amount</th>
            </tr>
          </thead>
          <tbody>
            {bill.items.map((item, i) => (
              <tr key={i} className="border-b border-border-light align-top">
                <td className="py-2 pr-2 text-body-muted">{i + 1}</td>
                <td className="py-2 pr-2">{item.name}</td>
                <td className="py-2 px-2 text-right whitespace-nowrap tabular-nums">
                  {formatNumber(item.quantity)} {item.unit}
                </td>
                <td className="py-2 px-2 text-right tabular-nums">{formatMoney(item.rate)}</td>
                <td className="py-2 px-2 text-right tabular-nums">
                  {item.discountPercent ? `${formatNumber(item.discountPercent)}%` : item.discount ? formatMoney(item.discount) : "–"}
                </td>
                <td className="py-2 pl-2 text-right font-semibold tabular-nums">{formatMoney(item.amount)}</td>
              </tr>
            ))}
          </tbody>
        </table>

        <div className="flex flex-wrap justify-between gap-6 mt-5">
          <div className="max-w-[380px] text-body-muted">
            <div className="text-[11px] font-bold tracking-[.1em] uppercase mb-1">Amount in words</div>
            <div className="text-ink">{amountInWords(bill.total)}</div>
            {bill.notes && (
              <>
                <div className="text-[11px] font-bold tracking-[.1em] uppercase mt-4 mb-1">Notes</div>
                <div className="text-ink whitespace-pre-line">{bill.notes}</div>
              </>
            )}
          </div>
          <dl className="w-full sm:w-[280px] space-y-1.5">
            <div className="flex justify-between">
              <dt className="text-body-muted">Subtotal</dt>
              <dd className="tabular-nums">{formatMoney(bill.subtotal)}</dd>
            </div>
            {bill.discount > 0 && (
              <div className="flex justify-between">
                <dt className="text-body-muted">Discount</dt>
                <dd className="tabular-nums">− {formatMoney(bill.discount)}</dd>
              </div>
            )}
            {isVatBill && (
              <>
                <div className="flex justify-between">
                  <dt className="text-body-muted">Taxable amount</dt>
                  <dd className="tabular-nums">{formatMoney(bill.taxableAmount)}</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-body-muted">VAT {bill.vatRate}%</dt>
                  <dd className="tabular-nums">{formatMoney(bill.vatAmount)}</dd>
                </div>
              </>
            )}
            <div className="flex justify-between border-t-2 border-ink pt-2 text-[16px] font-black">
              <dt>Total</dt>
              <dd className="tabular-nums">{formatMoney(bill.total)}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-body-muted">Paid</dt>
              <dd className="tabular-nums">{formatMoney(bill.paidAmount)}</dd>
            </div>
            {!cancelled && (
              <div className="flex justify-between font-bold">
                <dt>Balance due</dt>
                <dd className={`tabular-nums ${bill.dueAmount > 0 ? "text-red-600" : ""}`}>{formatMoney(bill.dueAmount)}</dd>
              </div>
            )}
          </dl>
        </div>

        {bill.payments.length > 0 && (
          <section className="mt-6 pt-4 border-t border-border-light">
            <div className="text-[11px] font-bold tracking-[.1em] text-body-muted uppercase mb-2">Payments received</div>
            <ul className="space-y-1">
              {bill.payments.map((p) => (
                <li key={p._id} className="flex justify-between gap-4">
                  <span>
                    {formatDate(p.date)} · {PAYMENT_METHOD_LABELS[p.method] ?? p.method}
                    {p.note ? ` · ${p.note}` : ""}
                  </span>
                  <span className="tabular-nums">{formatMoney(p.amount)}</span>
                </li>
              ))}
            </ul>
          </section>
        )}

        <footer className="mt-12 flex justify-between items-end gap-6 text-body-muted text-[12px]">
          <span>Thank you for your business.</span>
          <span className="border-t border-ink pt-1 w-44 text-center text-ink">Authorised signature</span>
        </footer>
      </article>

      {/* Record payment */}
      <Modal open={payOpen} onOpenChange={setPayOpen} title="Record payment" description={`Due: ${formatMoney(bill.dueAmount)}`}>
        <div className="flex flex-col gap-4">
          <Field label="Amount received">
            <input type="number" min={0} step="0.01" value={amount} onChange={(e) => setAmount(e.target.value)} className={inputClass()} autoFocus />
          </Field>
          <Field label="Method">
            <select value={method} onChange={(e) => setMethod(e.target.value)} className={inputClass()}>
              {Object.entries(PAYMENT_METHOD_LABELS).map(([value, text]) => (
                <option key={value} value={value}>
                  {text}
                </option>
              ))}
            </select>
          </Field>
          <Field label="Note (optional)">
            <input maxLength={200} value={note} onChange={(e) => setNote(e.target.value)} className={inputClass()} placeholder="Cheque no., reference" />
          </Field>
          <div className="flex justify-end gap-2">
            <button type="button" className={buttonClass.secondary} onClick={() => setPayOpen(false)}>
              Close
            </button>
            <button
              type="button"
              className={buttonClass.primary}
              disabled={addPayment.isPending || !(Number(amount) > 0)}
              onClick={() =>
                addPayment.mutate(
                  { amount: Number(amount), method, note },
                  {
                    onSuccess: () => {
                      toast.success("Payment recorded");
                      setPayOpen(false);
                      setNote("");
                    },
                    onError: (e) => toast.error(errorMessage(e)),
                  }
                )
              }
            >
              {addPayment.isPending && <Loader2 className="h-4 w-4 animate-spin" />}
              Save payment
            </button>
          </div>
        </div>
      </Modal>

      {/* Cancel bill */}
      <Modal
        open={cancelOpen}
        onOpenChange={setCancelOpen}
        title={`Cancel ${bill.billNumber}?`}
        description="The bill stays on record as cancelled, and items taken from stock are put back. This cannot be undone."
      >
        <div className="flex flex-col gap-4">
          <Field label="Reason">
            <input maxLength={300} value={reason} onChange={(e) => setReason(e.target.value)} className={inputClass()} placeholder="e.g. Wrong items, customer returned goods" autoFocus />
          </Field>
          <div className="flex justify-end gap-2">
            <button type="button" className={buttonClass.secondary} onClick={() => setCancelOpen(false)}>
              Keep bill
            </button>
            <button
              type="button"
              className={buttonClass.danger}
              disabled={cancelBill.isPending || reason.trim().length < 3}
              onClick={() =>
                cancelBill.mutate(
                  { reason },
                  {
                    onSuccess: () => {
                      toast.success("Bill cancelled and stock restored");
                      setCancelOpen(false);
                    },
                    onError: (e) => toast.error(errorMessage(e)),
                  }
                )
              }
            >
              {cancelBill.isPending && <Loader2 className="h-4 w-4 animate-spin" />}
              Cancel bill
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
