"use client";
import { useState } from "react";
import { toast } from "react-toastify";
import { Loader2 } from "lucide-react";
import { Modal, buttonClass, inputClass, labelClass } from "@/components/admin/ui";
import { useAdjustStock, useStockHistory } from "@/services/product.services";
import { errorMessage } from "@/helper/errorMessage";
import { formatDateTime, formatNumber } from "@/lib/format";

export const STOCK_REASON_LABELS: Record<string, string> = {
  initial: "Opening stock",
  restock: "Restock",
  adjustment: "Adjustment",
  damaged: "Damaged / lost",
  sale: "Sold on bill",
  "sale-cancelled": "Bill cancelled",
  return: "Returned by customer",
};

type Mode = "add" | "remove" | "set";

/** Restock, remove or set an exact count, with the product's stock history. */
export default function StockDialog({
  product,
  open,
  onOpenChange,
}: {
  product: { _id: string; name: string; unit: string; stock: number | null };
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const [mode, setMode] = useState<Mode>("add");
  const [quantity, setQuantity] = useState("");
  const [reason, setReason] = useState("damaged");
  const [note, setNote] = useState("");
  const adjust = useAdjustStock(product._id);
  const history = useStockHistory(product._id, open);

  const current = product.stock ?? 0;
  const qty = Number(quantity);
  const valid = quantity !== "" && Number.isFinite(qty) && qty >= 0 && (mode === "set" || qty > 0);
  const next = mode === "add" ? current + qty : mode === "remove" ? current - qty : qty;

  const submit = () => {
    if (!valid) return;
    if (next < 0) {
      toast.error(`Only ${current} ${product.unit} in stock.`);
      return;
    }
    adjust.mutate(
      { mode, quantity: qty, reason: mode === "add" ? "restock" : mode === "set" ? "adjustment" : reason, note },
      {
        onSuccess: (res) => {
          toast.success(`Stock updated: ${formatNumber(res.stock)} ${product.unit}`);
          setQuantity("");
          setNote("");
          history.refetch();
        },
        onError: (e) => toast.error(errorMessage(e)),
      }
    );
  };

  return (
    <Modal open={open} onOpenChange={onOpenChange} title={`Stock: ${product.name}`} wide>
      <div className="grid grid-cols-1 md:grid-cols-[1fr_1.1fr] gap-6">
        <div className="flex flex-col gap-4">
          <div className="bg-offwhite border border-border-light p-4">
            <div className={labelClass}>In stock now</div>
            <div className="text-[28px] font-black">
              {formatNumber(current)} <span className="text-base font-bold text-body-muted">{product.unit}</span>
            </div>
          </div>

          <div className="grid grid-cols-3 border border-border-light">
            {(
              [
                ["add", "Add stock"],
                ["remove", "Remove"],
                ["set", "Set count"],
              ] as const
            ).map(([value, text]) => (
              <button
                key={value}
                type="button"
                onClick={() => setMode(value)}
                className={`py-2.5 text-sm font-bold transition-colors ${
                  mode === value ? "bg-ink text-white" : "bg-white text-ink hover:bg-offwhite"
                }`}
              >
                {text}
              </button>
            ))}
          </div>

          <label className="flex flex-col gap-1.5">
            <span className={labelClass}>
              {mode === "add" ? "Quantity received" : mode === "remove" ? "Quantity to remove" : "Counted quantity"}
            </span>
            <input
              type="number"
              min={0}
              step="any"
              inputMode="decimal"
              value={quantity}
              onChange={(e) => setQuantity(e.target.value)}
              className={inputClass()}
              autoFocus
            />
          </label>

          {mode === "remove" && (
            <label className="flex flex-col gap-1.5">
              <span className={labelClass}>Reason</span>
              <select value={reason} onChange={(e) => setReason(e.target.value)} className={inputClass()}>
                <option value="damaged">Damaged / lost</option>
                <option value="adjustment">Other adjustment</option>
              </select>
            </label>
          )}

          <label className="flex flex-col gap-1.5">
            <span className={labelClass}>Note (optional)</span>
            <input
              type="text"
              maxLength={200}
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder={mode === "add" ? "Supplier, invoice no." : "What happened"}
              className={inputClass()}
            />
          </label>

          {valid && (
            <p className={`text-sm ${next < 0 ? "text-red-600" : "text-body-muted"}`}>
              New stock will be <strong className="text-ink">{formatNumber(next)} {product.unit}</strong>
            </p>
          )}

          <button type="button" onClick={submit} disabled={!valid || adjust.isPending} className={buttonClass.primary}>
            {adjust.isPending && <Loader2 className="h-4 w-4 animate-spin" />}
            Save stock change
          </button>
        </div>

        <div className="min-w-0">
          <div className={`${labelClass} mb-2`}>History</div>
          <div className="border border-border-light max-h-[360px] overflow-y-auto divide-y divide-border-light">
            {history.isLoading ? (
              <div className="p-4 text-sm text-body-muted">Loading…</div>
            ) : !history.data?.length ? (
              <div className="p-4 text-sm text-body-muted">No stock changes yet.</div>
            ) : (
              history.data.map((m) => (
                <div key={m._id} className="px-3.5 py-2.5 text-[13px] flex justify-between gap-3">
                  <div className="min-w-0">
                    <div className="font-semibold text-ink">
                      {STOCK_REASON_LABELS[m.reason] ?? m.reason}
                      {m.billNumber ? ` · ${m.billNumber}` : ""}
                    </div>
                    <div className="text-body-muted text-xs truncate">
                      {formatDateTime(m.createdAt)}
                      {m.note ? ` · ${m.note}` : ""}
                    </div>
                  </div>
                  <div className="text-right shrink-0">
                    <div className={`font-bold ${m.change >= 0 ? "text-forest" : "text-red-600"}`}>
                      {m.change >= 0 ? "+" : ""}
                      {formatNumber(m.change)}
                    </div>
                    <div className="text-body-muted text-xs">= {formatNumber(m.balanceAfter)}</div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </Modal>
  );
}
