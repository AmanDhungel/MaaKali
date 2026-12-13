"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { toast } from "react-toastify";
import { Loader2 } from "lucide-react";
import { Package, Plus, Trash2, User, UserPlus, X } from "react-feather";
import AdminPageHeader from "@/components/admin/AdminPageHeader";
import { Badge, Field, Section, Switch, buttonClass, inputClass, labelClass } from "@/components/admin/ui";
import { useProducts } from "@/services/product.services";
import { useCustomer, useCustomers } from "@/services/customer.services";
import { useBill, useCreateBill } from "@/services/bill.services";
import { billTotals, lineAmount, VAT_RATE } from "@/lib/billMath";
import { formatMoney, formatNumber } from "@/lib/format";
import { errorMessage } from "@/helper/errorMessage";
import { PAYMENT_METHOD_LABELS, type Customer } from "@/types/billing.types";
import type { AdminProduct } from "@/lib/inventory";

interface Line {
  key: string;
  product?: string;
  name: string;
  unit: string;
  quantity: string;
  rate: string;
  /** Line discount in percent. */
  discountPercent: string;
  /** Stock on hand when added (null = not tracked / custom). */
  stock: number | null;
}

type CustomerMode = "existing" | "new" | "walkin";

const newKey = () => Math.random().toString(36).slice(2, 10);
const num = (v: string) => (v.trim() === "" ? 0 : Number(v));
const todayInput = () => {
  const d = new Date();
  return new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
};

export default function BillEditor() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const createBill = useCreateBill();

  // Customer
  const [mode, setMode] = useState<CustomerMode>("existing");
  const [customerSearch, setCustomerSearch] = useState("");
  const [selected, setSelected] = useState<Customer | null>(null);
  const [newCustomer, setNewCustomer] = useState({ name: "", phone: "", address: "", pan: "" });
  const [saveCustomer, setSaveCustomer] = useState(true);
  const [walkInName, setWalkInName] = useState("Cash customer");

  // Items and totals
  const [lines, setLines] = useState<Line[]>([]);
  const [productSearch, setProductSearch] = useState("");
  const [discount, setDiscount] = useState("");
  const [vat, setVat] = useState(false);
  const [paid, setPaid] = useState("");
  const [method, setMethod] = useState("cash");
  const [notes, setNotes] = useState("");
  const [billDate, setBillDate] = useState(todayInput());
  const customItemRef = useRef<HTMLInputElement | null>(null);
  const [focusNewCustom, setFocusNewCustom] = useState(false);

  const customers = useCustomers({ search: customerSearch, limit: 6 }, mode === "existing" && customerSearch.length > 0 && !selected);
  const products = useProducts({ search: productSearch, limit: 8 }, productSearch.trim().length > 0);

  // Prefill: /admin/bills/new?customer=<id> or ?duplicate=<billId>
  const prefillCustomer = useCustomer(searchParams.get("customer") ?? "");
  const duplicate = useBill(searchParams.get("duplicate") ?? "");
  useEffect(() => {
    if (prefillCustomer.data?.customer) {
      setMode("existing");
      setSelected(prefillCustomer.data.customer);
    }
  }, [prefillCustomer.data]);
  useEffect(() => {
    const b = duplicate.data;
    if (!b) return;
    setLines(
      b.items.map((i) => ({
        key: newKey(),
        product: i.product,
        name: i.name,
        unit: i.unit,
        quantity: String(i.quantity),
        rate: String(i.rate),
        // Older bills stored a rupee discount: convert it to a percentage.
        discountPercent: i.discountPercent
          ? String(i.discountPercent)
          : i.discount && i.quantity * i.rate > 0
          ? String(Math.round(((i.discount / (i.quantity * i.rate)) * 100) * 100) / 100)
          : "",
        stock: null,
      }))
    );
    setDiscount(b.discount ? String(b.discount) : "");
    setVat(b.vatRate > 0);
    if (b.customer) {
      setMode("existing");
      setSelected({ _id: b.customer, ...b.customerSnapshot } as Customer);
    } else {
      setMode("walkin");
      setWalkInName(b.customerSnapshot.name);
    }
  }, [duplicate.data]);

  useEffect(() => {
    if (focusNewCustom) {
      customItemRef.current?.focus();
      setFocusNewCustom(false);
    }
  }, [focusNewCustom, lines]);

  const totals = useMemo(
    () =>
      billTotals(
        lines.map((l) => ({ quantity: num(l.quantity), rate: num(l.rate), discountPercent: num(l.discountPercent) })),
        num(discount),
        vat ? VAT_RATE : 0
      ),
    [lines, discount, vat]
  );
  const due = Math.max(0, totals.total - num(paid));

  const addProduct = (p: AdminProduct) => {
    setLines((current) => {
      const existing = current.find((l) => l.product === p._id);
      if (existing) {
        return current.map((l) => (l.product === p._id ? { ...l, quantity: String(num(l.quantity) + 1) } : l));
      }
      return [
        ...current,
        {
          key: newKey(),
          product: p._id,
          name: p.name,
          unit: p.unit,
          quantity: "1",
          rate: String(p.price),
          discountPercent: "",
          stock: p.stock,
        },
      ];
    });
    setProductSearch("");
  };

  const addCustom = () => {
    setLines((current) => [
      ...current,
      { key: newKey(), name: "", unit: "pcs", quantity: "1", rate: "", discountPercent: "", stock: null },
    ]);
    setFocusNewCustom(true);
  };

  const update = (key: string, patch: Partial<Line>) =>
    setLines((current) => current.map((l) => (l.key === key ? { ...l, ...patch } : l)));

  const overStock = (l: Line) => l.stock !== null && num(l.quantity) > l.stock;

  const submit = () => {
    const customer =
      mode === "existing"
        ? selected
          ? { name: selected.name, phone: selected.phone ?? "", address: selected.address ?? "", pan: selected.pan ?? "" }
          : null
        : mode === "new"
        ? newCustomer
        : { name: walkInName.trim() || "Cash customer", phone: "", address: "", pan: "" };

    if (!customer || !customer.name.trim()) return toast.error("Choose or enter a customer.");
    if (!lines.length) return toast.error("Add at least one item.");
    if (lines.some((l) => !l.name.trim())) return toast.error("Every item needs a name.");
    if (lines.some((l) => num(l.quantity) <= 0)) return toast.error("Quantities must be more than zero.");
    if (lines.some((l) => num(l.discountPercent) < 0 || num(l.discountPercent) > 100)) {
      return toast.error("Item discounts must be between 0% and 100%.");
    }
    const short = lines.find(overStock);
    if (short) return toast.error(`Only ${formatNumber(short.stock)} ${short.unit} of "${short.name}" in stock.`);
    if (totals.total <= 0) return toast.error("The bill total must be more than zero.");
    if (num(paid) > totals.total) return toast.error("Payment received is more than the bill total.");

    createBill.mutate(
      {
        customerId: mode === "existing" ? selected?._id : null,
        customer,
        saveCustomer: mode === "new" && saveCustomer,
        billDate,
        items: lines.map((l) => ({
          product: l.product ?? null,
          name: l.name.trim(),
          unit: l.unit,
          quantity: num(l.quantity),
          rate: num(l.rate),
          discountPercent: num(l.discountPercent),
        })),
        discount: num(discount),
        vatRate: vat ? VAT_RATE : 0,
        payment: { amount: num(paid), method: method as "cash" },
        notes,
      },
      {
        onSuccess: (bill) => {
          toast.success(`Bill ${bill.billNumber} saved`);
          router.push(`/admin/bills/${bill._id}`);
        },
        onError: (e) => toast.error(errorMessage(e)),
      }
    );
  };

  return (
    <div>
      <AdminPageHeader eyebrow="BILLING" title="New bill" />
      <div className="grid grid-cols-1 xl:grid-cols-[minmax(0,1fr)_300px] 2xl:grid-cols-[minmax(0,1fr)_340px] gap-6 items-start">
        <div className="flex flex-col gap-6 min-w-0">
          {/* Customer */}
          <Section title="Customer">
            <div className="grid grid-cols-3 border border-border-light mb-5">
              {(
                [
                  ["existing", "Existing", User],
                  ["new", "New customer", UserPlus],
                  ["walkin", "Walk-in", User],
                ] as const
              ).map(([value, text, Icon]) => (
                <button
                  key={value}
                  type="button"
                  onClick={() => setMode(value)}
                  className={`py-2.5 text-sm font-bold flex items-center justify-center gap-2 transition-colors ${
                    mode === value ? "bg-ink text-white" : "bg-white text-ink hover:bg-offwhite"
                  }`}
                >
                  <Icon className="h-4 w-4" /> {text}
                </button>
              ))}
            </div>

            {mode === "existing" &&
              (selected ? (
                <div className="flex items-start justify-between gap-4 bg-offwhite border border-border-light p-4">
                  <div>
                    <div className="font-extrabold text-ink">{selected.name}</div>
                    <div className="text-sm text-body-muted">
                      {[selected.phone, selected.address, selected.pan && `PAN ${selected.pan}`].filter(Boolean).join(" · ")}
                    </div>
                  </div>
                  <button type="button" className={buttonClass.small} onClick={() => setSelected(null)}>
                    Change
                  </button>
                </div>
              ) : (
                <div className="relative">
                  <input
                    value={customerSearch}
                    onChange={(e) => setCustomerSearch(e.target.value)}
                    placeholder="Search customers by name or phone"
                    className={inputClass()}
                    autoFocus
                  />
                  {customerSearch && (
                    <div className="absolute z-20 left-0 right-0 mt-1 bg-white border border-border-light shadow-xl max-h-72 overflow-y-auto">
                      {customers.isFetching && !customers.data ? (
                        <div className="p-3 text-sm text-body-muted">Searching…</div>
                      ) : customers.data?.items.length ? (
                        customers.data.items.map((c) => (
                          <button
                            key={c._id}
                            type="button"
                            onClick={() => {
                              setSelected(c);
                              setCustomerSearch("");
                            }}
                            className="w-full text-left px-3.5 py-2.5 hover:bg-offwhite border-b border-border-light last:border-0"
                          >
                            <div className="font-semibold text-ink">{c.name}</div>
                            <div className="text-xs text-body-muted">
                              {[c.phone, c.address].filter(Boolean).join(" · ")}
                              {c.stats.due > 0 && <span className="text-red-600"> · owes {formatMoney(c.stats.due)}</span>}
                            </div>
                          </button>
                        ))
                      ) : (
                        <div className="p-3 text-sm text-body-muted">
                          No customer found.{" "}
                          <button
                            type="button"
                            className="text-forest font-bold underline"
                            onClick={() => {
                              setMode("new");
                              setNewCustomer((n) => ({ ...n, name: customerSearch }));
                            }}
                          >
                            Add as new customer
                          </button>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              ))}

            {mode === "new" && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Field label="Name">
                  <input value={newCustomer.name} onChange={(e) => setNewCustomer({ ...newCustomer, name: e.target.value })} className={inputClass()} />
                </Field>
                <Field label="Phone">
                  <input type="tel" value={newCustomer.phone} onChange={(e) => setNewCustomer({ ...newCustomer, phone: e.target.value })} className={inputClass()} />
                </Field>
                <Field label="Address">
                  <input value={newCustomer.address} onChange={(e) => setNewCustomer({ ...newCustomer, address: e.target.value })} className={inputClass()} />
                </Field>
                <Field label="PAN / VAT no.">
                  <input value={newCustomer.pan} onChange={(e) => setNewCustomer({ ...newCustomer, pan: e.target.value })} className={inputClass()} />
                </Field>
                <div className="sm:col-span-2">
                  <Switch
                    checked={saveCustomer}
                    onChange={setSaveCustomer}
                    label="Save to customer list"
                    description="So their bills and dues are tracked together."
                  />
                </div>
              </div>
            )}

            {mode === "walkin" && (
              <Field label="Name on bill" hint="Not saved to the customer list.">
                <input value={walkInName} onChange={(e) => setWalkInName(e.target.value)} className={inputClass()} />
              </Field>
            )}
          </Section>

          {/* Items */}
          <Section title="Items" description="Pick items from stock (stock goes down automatically) or type in custom items.">
            <div className="flex flex-col sm:flex-row gap-3 mb-4">
              <div className="relative flex-1">
                <Package className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-body-muted" />
                <input
                  value={productSearch}
                  onChange={(e) => setProductSearch(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      e.preventDefault();
                      const first = products.data?.items.find((p) => p.stockStatus !== "out");
                      if (first) addProduct(first);
                    }
                    if (e.key === "Escape") setProductSearch("");
                  }}
                  placeholder="Add from stock: search name, brand or SKU"
                  className={`${inputClass()} pl-9`}
                />
                {productSearch.trim() && (
                  <div className="absolute z-20 left-0 right-0 mt-1 bg-white border border-border-light shadow-xl max-h-80 overflow-y-auto">
                    {products.isFetching && !products.data ? (
                      <div className="p-3 text-sm text-body-muted">Searching…</div>
                    ) : products.data?.items.length ? (
                      products.data.items.map((p) => {
                        const out = p.stockStatus === "out";
                        return (
                          <button
                            key={p._id}
                            type="button"
                            disabled={out}
                            onClick={() => addProduct(p)}
                            className="w-full text-left px-3.5 py-2.5 hover:bg-offwhite disabled:opacity-50 disabled:cursor-not-allowed border-b border-border-light last:border-0 flex items-center justify-between gap-3"
                          >
                            <span className="min-w-0">
                              <span className="block font-semibold text-ink truncate">{p.name}</span>
                              <span className="block text-xs text-body-muted">
                                {[p.brand, p.sku && `SKU ${p.sku}`, p.category].filter(Boolean).join(" · ")}
                              </span>
                            </span>
                            <span className="text-right shrink-0">
                              <span className="block font-bold text-sm">{formatMoney(p.price)}</span>
                              {p.stock === null ? (
                                <span className="text-xs text-body-muted">not tracked</span>
                              ) : (
                                <Badge tone={out ? "red" : p.stockStatus === "low" ? "amber" : "green"}>
                                  {out ? "Out of stock" : `${formatNumber(p.stock)} ${p.unit}`}
                                </Badge>
                              )}
                            </span>
                          </button>
                        );
                      })
                    ) : (
                      <div className="p-3 text-sm text-body-muted">
                        Nothing in stock matches.{" "}
                        <button type="button" className="text-forest font-bold underline" onClick={addCustom}>
                          Add as custom item
                        </button>
                      </div>
                    )}
                  </div>
                )}
              </div>
              <button type="button" onClick={addCustom} className={buttonClass.secondary}>
                <Plus className="h-4 w-4" /> Custom item
              </button>
            </div>

            {lines.length === 0 ? (
              <div className="border-2 border-dashed border-border-light py-10 text-center text-body-muted text-sm">
                No items yet. Search stock above, or add a custom item.
              </div>
            ) : (
              <div className="overflow-x-auto border border-border-light">
                <table className="w-full min-w-[600px] text-[13.5px]">
                  <thead className="bg-offwhite">
                    <tr className="text-left font-accent text-[10.5px] tracking-[.08em] text-ink/60 uppercase">
                      <th className="pl-3 pr-1 py-2.5 w-7">#</th>
                      <th className="px-3 py-2.5">Item</th>
                      <th className="px-1.5 py-2.5 w-[72px]">Qty</th>
                      <th className="px-1.5 py-2.5 w-[68px]">Unit</th>
                      <th className="px-1.5 py-2.5 w-[92px]">Rate</th>
                      <th className="px-1.5 py-2.5 w-[76px]">Disc. %</th>
                      <th className="px-2 py-2.5 w-[104px] text-right">Amount</th>
                      <th className="px-1 py-2.5 w-9" />
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border-light">
                    {lines.map((l, i) => {
                      const amount = lineAmount({ quantity: num(l.quantity), rate: num(l.rate), discountPercent: num(l.discountPercent) });
                      const isLast = i === lines.length - 1;
                      return (
                        <tr key={l.key} className="align-top">
                          <td className="pl-3 pr-1 py-2.5 text-body-muted">{i + 1}</td>
                          <td className="px-1.5 py-2">
                            {l.product ? (
                              <div>
                                <div className="font-semibold text-ink">{l.name}</div>
                                <div className={`text-xs ${overStock(l) ? "text-red-600 font-bold" : "text-body-muted"}`}>
                                  {l.stock === null ? "From stock" : `${formatNumber(l.stock)} ${l.unit} in stock`}
                                </div>
                              </div>
                            ) : (
                              <input
                                ref={isLast ? customItemRef : undefined}
                                value={l.name}
                                onChange={(e) => update(l.key, { name: e.target.value })}
                                placeholder="Item description"
                                className={inputClass(!l.name.trim())}
                              />
                            )}
                          </td>
                          <td className="px-1.5 py-2">
                            <input
                              type="number"
                              min={0}
                              step="any"
                              inputMode="decimal"
                              value={l.quantity}
                              onChange={(e) => update(l.key, { quantity: e.target.value })}
                              className={inputClass(overStock(l) || num(l.quantity) <= 0)}
                            />
                          </td>
                          <td className="px-1.5 py-2">
                            {l.product ? (
                              <span className="inline-block pt-2.5 text-body-muted">{l.unit}</span>
                            ) : (
                              <input value={l.unit} onChange={(e) => update(l.key, { unit: e.target.value })} className={inputClass()} />
                            )}
                          </td>
                          <td className="px-1.5 py-2">
                            <input
                              type="number"
                              min={0}
                              step="0.01"
                              inputMode="decimal"
                              value={l.rate}
                              onChange={(e) => update(l.key, { rate: e.target.value })}
                              className={inputClass()}
                            />
                          </td>
                          <td className="px-1.5 py-2">
                            <input
                              type="number"
                              min={0}
                              step="0.01"
                              inputMode="decimal"
                              max={100}
                              value={l.discountPercent}
                              onChange={(e) => update(l.key, { discountPercent: e.target.value })}
                              placeholder="0"
                              aria-label="Discount percent"
                              className={inputClass(num(l.discountPercent) < 0 || num(l.discountPercent) > 100)}
                            />
                          </td>
                          <td className="px-2 py-2.5 text-right font-bold tabular-nums whitespace-nowrap">{formatMoney(amount)}</td>
                          <td className="px-1 py-2">
                            <button
                              type="button"
                              aria-label={`Remove ${l.name || "item"}`}
                              onClick={() => setLines((c) => c.filter((x) => x.key !== l.key))}
                              className="p-2 text-body-muted hover:text-red-600"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </Section>
        </div>

        {/* Summary */}
        <aside className="xl:sticky xl:top-6 flex flex-col gap-4">
          <div className="bg-white border border-border-light p-5 flex flex-col gap-4">
            <Field label="Bill date">
              <input type="date" value={billDate} max={todayInput()} onChange={(e) => setBillDate(e.target.value)} className={inputClass()} />
            </Field>

            <dl className="text-[14px] space-y-2">
              <div className="flex justify-between">
                <dt className="text-body-muted">Subtotal</dt>
                <dd className="font-semibold tabular-nums">{formatMoney(totals.subtotal)}</dd>
              </div>
              <div className="flex justify-between items-center gap-3">
                <dt className="text-body-muted">Discount</dt>
                <dd className="w-32">
                  <input
                    type="number"
                    min={0}
                    step="0.01"
                    inputMode="decimal"
                    value={discount}
                    onChange={(e) => setDiscount(e.target.value)}
                    placeholder="0"
                    className={`${inputClass()} text-right py-1.5`}
                  />
                </dd>
              </div>
              <div className="flex justify-between items-center">
                <dt>
                  <Switch checked={vat} onChange={setVat} label={`VAT ${VAT_RATE}%`} />
                </dt>
                <dd className="font-semibold tabular-nums">{formatMoney(totals.vatAmount)}</dd>
              </div>
              <div className="flex justify-between border-t border-border-light pt-3 text-[18px]">
                <dt className="font-black">Total</dt>
                <dd className="font-black tabular-nums">{formatMoney(totals.total)}</dd>
              </div>
            </dl>

            <div className="border-t border-border-light pt-4 flex flex-col gap-3">
              <div className="flex items-end gap-2">
                <Field label="Received now" className="flex-1">
                  <input
                    type="number"
                    min={0}
                    step="0.01"
                    inputMode="decimal"
                    value={paid}
                    onChange={(e) => setPaid(e.target.value)}
                    placeholder="0"
                    className={inputClass(num(paid) > totals.total)}
                  />
                </Field>
                <button type="button" className={buttonClass.secondary} onClick={() => setPaid(String(totals.total))}>
                  Full
                </button>
              </div>
              <Field label="Payment method">
                <select value={method} onChange={(e) => setMethod(e.target.value)} className={inputClass()}>
                  {Object.entries(PAYMENT_METHOD_LABELS).map(([value, text]) => (
                    <option key={value} value={value}>
                      {text}
                    </option>
                  ))}
                </select>
              </Field>
              <div className="flex justify-between text-[15px]">
                <span className={labelClass}>Due after this bill</span>
                <span className={`font-black tabular-nums ${due > 0 ? "text-red-600" : "text-forest"}`}>{formatMoney(due)}</span>
              </div>
            </div>

            <Field label="Notes on bill (optional)">
              <textarea rows={2} maxLength={500} value={notes} onChange={(e) => setNotes(e.target.value)} className={inputClass()} />
            </Field>

            <button type="button" onClick={submit} disabled={createBill.isPending} className={`${buttonClass.primary} py-3 text-[15px]`}>
              {createBill.isPending && <Loader2 className="h-4 w-4 animate-spin" />}
              Save bill
            </button>
            <button type="button" className={buttonClass.secondary} onClick={() => router.push("/admin/bills")}>
              <X className="h-4 w-4" /> Cancel
            </button>
          </div>
        </aside>
      </div>
    </div>
  );
}
