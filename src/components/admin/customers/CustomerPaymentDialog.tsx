"use client";
import { useEffect, useMemo, useState } from "react";
import { toast } from "react-toastify";
import { Loader2 } from "lucide-react";
import { Field, Modal, buttonClass, inputClass } from "@/components/admin/ui";
import { useCustomerPayment } from "@/services/customer.services";
import { errorMessage } from "@/helper/errorMessage";
import { formatDate, formatMoney } from "@/lib/format";
import { round2 } from "@/lib/billMath";
import { PAYMENT_METHOD_LABELS, type CustomerLedger } from "@/types/billing.types";

/**
 * Money received from a customer: either a general payment, applied to
 * their oldest unpaid bills first, or a payment against one chosen bill.
 */
export default function CustomerPaymentDialog({
  customerId,
  bills,
  open,
  onOpenChange,
  initialBillId,
}: {
  customerId: string;
  bills: CustomerLedger["bills"];
  open: boolean;
  onOpenChange: (open: boolean) => void;
  initialBillId?: string | null;
}) {
  const pay = useCustomerPayment(customerId);
  // Oldest first: the order a general payment is applied in.
  const unpaid = useMemo(
    () =>
      bills
        .filter((b) => b.status === "issued" && b.dueAmount > 0)
        .sort((a, b) => +new Date(a.billDate) - +new Date(b.billDate)),
    [bills]
  );
  const totalDue = round2(unpaid.reduce((s, b) => s + b.dueAmount, 0));

  const [mode, setMode] = useState<"general" | "bill">("general");
  const [billId, setBillId] = useState("");
  const [amount, setAmount] = useState("");
  const [method, setMethod] = useState("cash");
  const [note, setNote] = useState("");

  useEffect(() => {
    if (!open) return;
    const start = initialBillId && unpaid.some((b) => b._id === initialBillId) ? initialBillId : "";
    setMode(start ? "bill" : "general");
    setBillId(start || unpaid[0]?._id || "");
    setAmount(String(start ? unpaid.find((b) => b._id === start)!.dueAmount : totalDue));
    setNote("");
  }, [open, initialBillId, unpaid, totalDue]);

  const selected = unpaid.find((b) => b._id === billId);
  const limit = mode === "bill" ? selected?.dueAmount ?? 0 : totalDue;
  const value = Number(amount);
  const valid = value > 0 && value <= limit + 0.001;

  // Preview of how a general payment is split.
  const allocation = useMemo(() => {
    let left = value > 0 ? value : 0;
    return unpaid
      .map((b) => {
        const part = round2(Math.min(left, b.dueAmount));
        left = round2(left - part);
        return { ...b, part };
      })
      .filter((b) => b.part > 0);
  }, [unpaid, value]);

  const submit = () =>
    pay.mutate(
      { amount: value, method, note, billId: mode === "bill" ? billId : null },
      {
        onSuccess: (r) => {
          toast.success(
            r.applied.length > 1
              ? `${formatMoney(r.amount)} received, applied to ${r.applied.length} bills`
              : `${formatMoney(r.amount)} received for ${r.applied[0]?.billNumber}`
          );
          onOpenChange(false);
        },
        onError: (e) => toast.error(errorMessage(e)),
      }
    );

  return (
    <Modal open={open} onOpenChange={onOpenChange} title="Record payment" description={`Total due: ${formatMoney(totalDue)}`} wide>
      {unpaid.length === 0 ? (
        <p className="text-body-muted">This customer has nothing due.</p>
      ) : (
        <div className="flex flex-col gap-4">
          <div className="grid grid-cols-2 border border-border-light">
            {(
              [
                ["general", "General payment"],
                ["bill", "Against a bill"],
              ] as const
            ).map(([value, text]) => (
              <button
                key={value}
                type="button"
                onClick={() => {
                  setMode(value);
                  setAmount(String(value === "bill" ? selected?.dueAmount ?? 0 : totalDue));
                }}
                className={`py-2.5 text-sm font-bold transition-colors ${mode === value ? "bg-ink text-white" : "bg-white hover:bg-offwhite"}`}
              >
                {text}
              </button>
            ))}
          </div>

          {mode === "bill" ? (
            <Field label="Bill">
              <select
                value={billId}
                onChange={(e) => {
                  setBillId(e.target.value);
                  setAmount(String(unpaid.find((b) => b._id === e.target.value)?.dueAmount ?? ""));
                }}
                className={inputClass()}
              >
                {unpaid.map((b) => (
                  <option key={b._id} value={b._id}>
                    {b.billNumber} · {formatDate(b.billDate)} · due {formatMoney(b.dueAmount)}
                  </option>
                ))}
              </select>
            </Field>
          ) : (
            <p className="text-sm text-body-muted">Applied to the oldest unpaid bills first.</p>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Field label="Amount received" error={value > limit + 0.001 ? `At most ${formatMoney(limit)}` : undefined}>
              <input
                type="number"
                min={0}
                step="0.01"
                inputMode="decimal"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                className={inputClass(value > limit + 0.001)}
                autoFocus
              />
            </Field>
            <Field label="Method">
              <select value={method} onChange={(e) => setMethod(e.target.value)} className={inputClass()}>
                {Object.entries(PAYMENT_METHOD_LABELS).map(([v, t]) => (
                  <option key={v} value={v}>
                    {t}
                  </option>
                ))}
              </select>
            </Field>
          </div>
          <Field label="Note (optional)">
            <input maxLength={200} value={note} onChange={(e) => setNote(e.target.value)} className={inputClass()} placeholder="Cheque no., reference" />
          </Field>

          {mode === "general" && allocation.length > 0 && (
            <div className="bg-offwhite border border-border-light p-3 text-sm">
              <div className="font-bold mb-1.5">This payment covers</div>
              <ul className="space-y-1">
                {allocation.map((b) => (
                  <li key={b._id} className="flex justify-between gap-3">
                    <span>
                      {b.billNumber} · {formatDate(b.billDate)}
                      {b.part < b.dueAmount && <span className="text-body-muted"> (part of {formatMoney(b.dueAmount)})</span>}
                    </span>
                    <span className="tabular-nums font-semibold">{formatMoney(b.part)}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          <div className="flex justify-end gap-2">
            <button type="button" className={buttonClass.secondary} onClick={() => onOpenChange(false)}>
              Close
            </button>
            <button type="button" className={buttonClass.primary} disabled={!valid || pay.isPending} onClick={submit}>
              {pay.isPending && <Loader2 className="h-4 w-4 animate-spin" />}
              Save payment
            </button>
          </div>
        </div>
      )}
    </Modal>
  );
}
