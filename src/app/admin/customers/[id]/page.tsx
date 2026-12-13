"use client";
import Link from "next/link";
import { useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { toast } from "react-toastify";
import { ArrowLeft, DollarSign, Edit2, FilePlus, Trash2 } from "react-feather";
import { Badge, ConfirmButton, EmptyState, PageLoader, StatCard, buttonClass } from "@/components/admin/ui";
import CustomerFormDialog from "@/components/admin/customers/CustomerFormDialog";
import CustomerPaymentDialog from "@/components/admin/customers/CustomerPaymentDialog";
import { BillStatusBadge } from "@/components/admin/bills/BillStatus";
import { useCustomer, useDeleteCustomer } from "@/services/customer.services";
import { formatDate, formatMoney, formatNumber } from "@/lib/format";
import { errorMessage } from "@/helper/errorMessage";
import { PAYMENT_METHOD_LABELS } from "@/types/billing.types";

type Tab = "statement" | "bills" | "payments" | "returns";

const th = "px-4 py-3 text-left font-accent text-[11px] tracking-[.08em] text-ink/60 uppercase";

/** Customer ledger: statement with running balance, bills, payments and returns. */
export default function CustomerPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const { data, isLoading } = useCustomer(id);
  const deleteCustomer = useDeleteCustomer();
  const [editing, setEditing] = useState(false);
  const [paying, setPaying] = useState(false);
  const [payBill, setPayBill] = useState<string | null>(null);
  const [tab, setTab] = useState<Tab>("statement");

  if (isLoading || !data) return <PageLoader />;
  const { customer, stats, bills, payments, returns, statement } = data;
  const liveReturns = returns.filter((r) => !r.cancelled).length;

  const openPayment = (billId: string | null = null) => {
    setPayBill(billId);
    setPaying(true);
  };

  const tabs: { value: Tab; label: string; count: number }[] = [
    { value: "statement", label: "Statement", count: statement.length },
    { value: "bills", label: "Bills", count: bills.length },
    { value: "payments", label: "Payments", count: payments.length },
    { value: "returns", label: "Returns", count: returns.length },
  ];

  return (
    <div>
      <div className="flex flex-wrap items-start justify-between gap-4 mb-6">
        <div>
          <Link href="/admin/customers" className="inline-flex items-center gap-1.5 text-sm font-bold text-forest mb-2">
            <ArrowLeft className="h-3.5 w-3.5" /> Customers
          </Link>
          <h1 className="text-[24px] md:text-[28px] font-black">{customer.name}</h1>
          <p className="text-body-muted text-sm mt-1">
            {[customer.phone, customer.email, customer.address, customer.pan && `PAN ${customer.pan}`].filter(Boolean).join(" · ") ||
              "No contact details"}
          </p>
          {customer.notes && <p className="text-sm mt-2 max-w-[640px]">{customer.notes}</p>}
        </div>
        <div className="flex flex-wrap gap-2">
          <Link href={`/admin/bills/new?customer=${customer._id}`} className={buttonClass.primary}>
            <FilePlus className="h-4 w-4" /> New bill
          </Link>
          {stats.due > 0 && (
            <button type="button" onClick={() => openPayment()} className={buttonClass.secondary}>
              <DollarSign className="h-4 w-4" /> Record payment
            </button>
          )}
          <button type="button" onClick={() => setEditing(true)} className={buttonClass.secondary}>
            <Edit2 className="h-4 w-4" /> Edit
          </button>
          {bills.length === 0 && (
            <ConfirmButton
              label={<><Trash2 className="h-3.5 w-3.5" /> Delete</>}
              title="Delete this customer?"
              description="They have no bills, so nothing else is affected."
              onConfirm={async () => {
                try {
                  await deleteCustomer.mutateAsync(customer._id);
                  toast.success("Customer deleted");
                  router.push("/admin/customers");
                } catch (e) {
                  toast.error(errorMessage(e));
                }
              }}
            />
          )}
        </div>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <StatCard label="Billed" value={formatMoney(stats.billed, 0)} hint={`${stats.bills} bill${stats.bills === 1 ? "" : "s"}, after returns`} />
        <StatCard label="Received" value={formatMoney(stats.received, 0)} hint="Payments less refunds" />
        <StatCard label="Returned" value={formatMoney(stats.returned, 0)} hint={`${liveReturns} return${liveReturns === 1 ? "" : "s"}`} />
        <StatCard label="Balance due" value={formatMoney(stats.due, 0)} tone={stats.due > 0 ? "danger" : "default"} />
      </div>

      <div className="flex gap-1 overflow-x-auto border-b border-border-light mb-4" role="tablist">
        {tabs.map((t) => (
          <button
            key={t.value}
            type="button"
            role="tab"
            aria-selected={tab === t.value}
            onClick={() => setTab(t.value)}
            className={`shrink-0 whitespace-nowrap px-4 py-2.5 text-sm font-bold -mb-px border-b-2 transition-colors ${
              tab === t.value ? "border-forest text-forest" : "border-transparent text-body-muted hover:text-ink"
            }`}
          >
            {t.label} <span className="ml-1 text-xs font-semibold text-body-muted">{t.count}</span>
          </button>
        ))}
      </div>

      {tab === "statement" &&
        (statement.length === 0 ? (
          <EmptyState title="Nothing on this account yet" />
        ) : (
          <div className="bg-white border border-border-light overflow-x-auto">
            <table className="w-full min-w-[760px] text-[13.5px]">
              <thead>
                <tr className="border-b border-border-light">
                  <th className={th}>Date</th>
                  <th className={th}>Details</th>
                  <th className={`${th} text-right`}>Charged</th>
                  <th className={`${th} text-right`}>Paid / returned</th>
                  <th className={`${th} text-right`}>Balance</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border-light">
                {statement.map((e, i) => (
                  <tr
                    key={i}
                    onClick={() => e.billId && router.push(`/admin/bills/${e.billId}`)}
                    className={e.billId ? "cursor-pointer hover:bg-offwhite" : ""}
                  >
                    <td className="px-4 py-3 whitespace-nowrap">{formatDate(e.date)}</td>
                    <td className="px-4 py-3">
                      <span className="mr-2">
                        {e.type === "bill" && <Badge tone="blue">Bill</Badge>}
                        {e.type === "payment" && <Badge tone="green">Payment</Badge>}
                        {e.type === "return" && <Badge tone="amber">Return</Badge>}
                        {e.type === "refund" && <Badge tone="gray">Refund</Badge>}
                      </span>
                      {e.description}
                    </td>
                    <td className="px-4 py-3 text-right tabular-nums">{e.debit ? formatMoney(e.debit) : ""}</td>
                    <td className="px-4 py-3 text-right tabular-nums text-forest">{e.credit ? formatMoney(e.credit) : ""}</td>
                    <td className={`px-4 py-3 text-right tabular-nums font-bold ${e.balance > 0 ? "text-red-600" : ""}`}>
                      {formatMoney(e.balance)}
                    </td>
                  </tr>
                ))}
              </tbody>
              <tfoot>
                <tr className="border-t-2 border-ink">
                  <td colSpan={4} className="px-4 py-3 text-right font-black">
                    Balance due
                  </td>
                  <td className={`px-4 py-3 text-right font-black tabular-nums ${stats.due > 0 ? "text-red-600" : ""}`}>{formatMoney(stats.due)}</td>
                </tr>
              </tfoot>
            </table>
          </div>
        ))}

      {tab === "bills" &&
        (bills.length === 0 ? (
          <EmptyState title="No bills yet" />
        ) : (
          <div className="bg-white border border-border-light overflow-x-auto">
            <table className="w-full min-w-[820px] text-[13.5px]">
              <thead>
                <tr className="border-b border-border-light">
                  <th className={th}>Bill</th>
                  <th className={th}>Date</th>
                  <th className={`${th} text-right`}>Total</th>
                  <th className={`${th} text-right`}>Returned</th>
                  <th className={`${th} text-right`}>Paid</th>
                  <th className={`${th} text-right`}>Due</th>
                  <th className={th}>Status</th>
                  <th className={th} />
                </tr>
              </thead>
              <tbody className="divide-y divide-border-light">
                {bills.map((b) => (
                  <tr key={b._id} onClick={() => router.push(`/admin/bills/${b._id}`)} className="cursor-pointer hover:bg-offwhite">
                    <td className="px-4 py-3 font-bold">{b.billNumber}</td>
                    <td className="px-4 py-3">{formatDate(b.billDate)}</td>
                    <td className="px-4 py-3 text-right tabular-nums">{formatMoney(b.total)}</td>
                    <td className="px-4 py-3 text-right tabular-nums">{b.returnedAmount ? `− ${formatMoney(b.returnedAmount)}` : "–"}</td>
                    <td className="px-4 py-3 text-right tabular-nums">{formatMoney(b.paidAmount)}</td>
                    <td className={`px-4 py-3 text-right tabular-nums ${b.dueAmount > 0 ? "text-red-600 font-bold" : ""}`}>{formatMoney(b.dueAmount)}</td>
                    <td className="px-4 py-3">
                      <BillStatusBadge status={b.status} paymentStatus={b.paymentStatus} />
                    </td>
                    <td className="px-4 py-3 text-right">
                      {b.status === "issued" && b.dueAmount > 0 && (
                        <button
                          type="button"
                          className={buttonClass.small}
                          onClick={(ev) => {
                            ev.stopPropagation();
                            openPayment(b._id);
                          }}
                        >
                          Pay
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ))}

      {tab === "payments" &&
        (payments.length === 0 ? (
          <EmptyState title="No payments yet" />
        ) : (
          <div className="bg-white border border-border-light overflow-x-auto">
            <table className="w-full min-w-[720px] text-[13.5px]">
              <thead>
                <tr className="border-b border-border-light">
                  <th className={th}>Date</th>
                  <th className={`${th} text-right`}>Amount</th>
                  <th className={th}>Method</th>
                  <th className={th}>Applied to</th>
                  <th className={th}>Note</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border-light">
                {payments.map((p) => (
                  <tr key={p.id} className={p.bills.every((b) => b.cancelled) ? "text-body-muted" : ""}>
                    <td className="px-4 py-3 whitespace-nowrap">{formatDate(p.date)}</td>
                    <td className="px-4 py-3 text-right tabular-nums font-bold">{formatMoney(p.amount)}</td>
                    <td className="px-4 py-3">{PAYMENT_METHOD_LABELS[p.method] ?? p.method}</td>
                    <td className="px-4 py-3">
                      <div className="flex flex-wrap gap-1.5">
                        {p.bills.map((b) => (
                          <Link key={b.billId} href={`/admin/bills/${b.billId}`} className="hover:underline">
                            <Badge tone={b.cancelled ? "gray" : "blue"}>
                              {b.billNumber}
                              {p.bills.length > 1 ? ` · ${formatMoney(b.amount)}` : ""}
                              {b.cancelled ? " (cancelled)" : ""}
                            </Badge>
                          </Link>
                        ))}
                      </div>
                    </td>
                    <td className="px-4 py-3 text-body-muted">{p.note}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ))}

      {tab === "returns" &&
        (returns.length === 0 ? (
          <EmptyState title="No returns yet" text="Returns are recorded from a bill: open the bill and choose Return items." />
        ) : (
          <div className="flex flex-col gap-3">
            {returns.map((r) => (
              <div key={r.id} className={`bg-white border border-border-light p-4 ${r.cancelled ? "opacity-60" : ""}`}>
                <div className="flex flex-wrap items-center justify-between gap-3 mb-2">
                  <div className="text-sm">
                    <span className="font-bold">{formatDate(r.date)}</span> · against{" "}
                    <Link href={`/admin/bills/${r.billId}`} className="font-bold text-forest hover:underline">
                      {r.billNumber}
                    </Link>
                    {r.cancelled && <span className="text-body-muted"> (bill cancelled)</span>}
                  </div>
                  <div className="text-sm">
                    Credit <strong className="tabular-nums">{formatMoney(r.total)}</strong>
                    {Math.abs(r.total - r.items.reduce((sum, i) => sum + i.amount, 0)) > 0.005 && <span className="text-body-muted"> (after bill discount and VAT)</span>}
                    {r.refundAmount > 0 && (
                      <span className="text-body-muted">
                        {" "}
                        · refunded {formatMoney(r.refundAmount)} ({PAYMENT_METHOD_LABELS[r.refundMethod ?? "cash"]})
                      </span>
                    )}
                  </div>
                </div>
                <ul className="text-sm text-body-muted space-y-0.5">
                  {r.items.map((i, k) => (
                    <li key={k}>
                      {i.name}: {formatNumber(i.quantity)} {i.unit} × {formatMoney(i.unitPrice)} = {formatMoney(i.amount)}
                    </li>
                  ))}
                </ul>
                {r.note && <p className="text-sm mt-1.5">{r.note}</p>}
              </div>
            ))}
          </div>
        ))}

      <CustomerFormDialog open={editing} onOpenChange={setEditing} customer={customer} />
      <CustomerPaymentDialog customerId={customer._id} bills={bills} open={paying} onOpenChange={setPaying} initialBillId={payBill} />
    </div>
  );
}
