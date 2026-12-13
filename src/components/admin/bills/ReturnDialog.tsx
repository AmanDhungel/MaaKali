"use client";
import { useEffect, useState } from "react";
import { toast } from "react-toastify";
import { Loader2 } from "lucide-react";
import { Field, Modal, buttonClass, inputClass } from "@/components/admin/ui";
import { useReturnItems } from "@/services/bill.services";
import { returnValue, returnedQuantity, round2 } from "@/lib/billMath";
import { formatMoney, formatNumber } from "@/lib/format";
import { errorMessage } from "@/helper/errorMessage";
import { PAYMENT_METHOD_LABELS, type Bill } from "@/types/billing.types";

/**
 * Take back items sold on this bill. Each item is valued at the price on
 * this bill (after its line discount, with its share of the bill discount
 * and VAT), never at today's price.
 */
export default function ReturnDialog({ bill, open, onOpenChange }: { bill: Bill; open: boolean; onOpenChange: (open: boolean) => void }) {
  const returnItems = useReturnItems(bill._id);
  const [qty, setQty] = useState<Record<number, string>>({});
  const [refundMethod, setRefundMethod] = useState("cash");
  const [note, setNote] = useState("");

  useEffect(() => {
    if (open) {
      setQty({});
      setNote("");
    }
  }, [open]);

  const rows = bill.items.map((item, index) => {
    const returned = returnedQuantity(bill, index);
    return { item, index, returned, left: round2(item.quantity - returned) };
  });
  const tooMany = (index: number, left: number) => {
    const value = Number(qty[index] || 0);
    return !Number.isFinite(value) || value < 0 || value > left + 1e-9;
  };
  const invalid = rows.some((r) => tooMany(r.index, r.left));
  const picks = rows.map((r) => ({ index: r.index, quantity: Number(qty[r.index] || 0) })).filter((p) => p.quantity > 0);

  const net = bill.netTotal ?? bill.total;
  const preview = picks.length && !invalid ? returnValue({ ...bill, netTotal: net }, picks) : null;
  const refund = preview ? Math.max(0, round2(bill.paidAmount - (net - preview.total))) : 0;
  const stillDue = preview ? Math.max(0, round2(net - preview.total - bill.paidAmount)) : 0;

  const submit = () =>
    returnItems.mutate(
      { items: picks, refundMethod, note },
      {
        onSuccess: (r) => {
          toast.success(
            r.refundAmount > 0
              ? `Return saved. Refund ${formatMoney(r.refundAmount)} to the customer.`
              : `Return saved: ${formatMoney(r.returnTotal)} taken off the bill.`
          );
          onOpenChange(false);
        },
        onError: (e) => toast.error(errorMessage(e)),
      }
    );

  return (
    <Modal
      open={open}
      onOpenChange={onOpenChange}
      title={`Return items · ${bill.billNumber}`}
      description="Items are valued at this bill's prices, not today's. Stock items go back into stock."
      wide
    >
      <div className="flex flex-col gap-4">
        <div className="overflow-x-auto border border-border-light">
          <table className="w-full min-w-[560px] text-[13.5px]">
            <thead className="bg-offwhite">
              <tr className="text-left text-[10.5px] font-bold tracking-[.08em] text-ink/60 uppercase">
                <th className="px-3 py-2">Item</th>
                <th className="px-3 py-2 text-right">Sold</th>
                <th className="px-3 py-2 text-right">Returned</th>
                <th className="px-3 py-2 text-right">Price each</th>
                <th className="px-3 py-2 w-[130px]">Return now</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border-light">
              {rows.map(({ item, index, returned, left }) => (
                <tr key={index} className={left <= 0 ? "text-body-muted" : ""}>
                  <td className="px-3 py-2">{item.name}</td>
                  <td className="px-3 py-2 text-right tabular-nums whitespace-nowrap">
                    {formatNumber(item.quantity)} {item.unit}
                  </td>
                  <td className="px-3 py-2 text-right tabular-nums">{returned ? formatNumber(returned) : "–"}</td>
                  <td className="px-3 py-2 text-right tabular-nums">{formatMoney(item.quantity ? item.amount / item.quantity : 0)}</td>
                  <td className="px-3 py-1.5">
                    {left > 0 ? (
                      <div className="flex items-center gap-1">
                        <input
                          type="number"
                          min={0}
                          max={left}
                          step="any"
                          inputMode="decimal"
                          value={qty[index] ?? ""}
                          onChange={(e) => setQty({ ...qty, [index]: e.target.value })}
                          placeholder="0"
                          aria-label={`Quantity of ${item.name} to return`}
                          className={`${inputClass(tooMany(index, left))} !py-1.5`}
                        />
                        <button type="button" className="text-xs font-bold text-forest px-1.5 hover:underline" onClick={() => setQty({ ...qty, [index]: String(left) })}>
                          All
                        </button>
                      </div>
                    ) : (
                      <span className="text-xs">All returned</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {invalid && <p className="text-sm text-red-600">You can&apos;t return more than is left on the bill.</p>}

        {preview && (
          <div className="bg-offwhite border border-border-light p-4 text-sm space-y-1">
            <div className="flex justify-between">
              <span className="text-body-muted">Items at bill price</span>
              <span className="tabular-nums">{formatMoney(preview.subtotal)}</span>
            </div>
            {preview.discount > 0 && (
              <div className="flex justify-between">
                <span className="text-body-muted">Share of bill discount</span>
                <span className="tabular-nums">− {formatMoney(preview.discount)}</span>
              </div>
            )}
            {preview.vatAmount > 0 && (
              <div className="flex justify-between">
                <span className="text-body-muted">VAT {bill.vatRate}%</span>
                <span className="tabular-nums">{formatMoney(preview.vatAmount)}</span>
              </div>
            )}
            <div className="flex justify-between font-black text-[15px] border-t border-border-light pt-1.5">
              <span>Return value</span>
              <span className="tabular-nums">{formatMoney(preview.total)}</span>
            </div>
            <div className="flex justify-between text-body-muted">
              <span>Bill total after return</span>
              <span className="tabular-nums">{formatMoney(net - preview.total)}</span>
            </div>
            {refund > 0 ? (
              <div className="flex justify-between font-bold text-red-600">
                <span>Refund to customer</span>
                <span className="tabular-nums">{formatMoney(refund)}</span>
              </div>
            ) : (
              <div className="flex justify-between text-body-muted">
                <span>Still due after return</span>
                <span className="tabular-nums">{formatMoney(stillDue)}</span>
              </div>
            )}
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {refund > 0 && (
            <Field label="Refund paid by">
              <select value={refundMethod} onChange={(e) => setRefundMethod(e.target.value)} className={inputClass()}>
                {Object.entries(PAYMENT_METHOD_LABELS).map(([value, text]) => (
                  <option key={value} value={value}>
                    {text}
                  </option>
                ))}
              </select>
            </Field>
          )}
          <Field label="Note (optional)" className={refund > 0 ? "" : "sm:col-span-2"}>
            <input maxLength={300} value={note} onChange={(e) => setNote(e.target.value)} className={inputClass()} placeholder="e.g. Unused, unopened" />
          </Field>
        </div>

        <div className="flex justify-end gap-2">
          <button type="button" className={buttonClass.secondary} onClick={() => onOpenChange(false)}>
            Close
          </button>
          <button type="button" className={buttonClass.primary} disabled={!preview || returnItems.isPending} onClick={submit}>
            {returnItems.isPending && <Loader2 className="h-4 w-4 animate-spin" />}
            Save return
          </button>
        </div>
      </div>
    </Modal>
  );
}
