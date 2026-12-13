"use client";
import Link from "next/link";
import { useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { toast } from "react-toastify";
import { ArrowLeft, Edit2, FilePlus, Trash2 } from "react-feather";
import { ConfirmButton, EmptyState, PageLoader, StatCard, buttonClass } from "@/components/admin/ui";
import CustomerFormDialog from "@/components/admin/customers/CustomerFormDialog";
import { BillStatusBadge } from "@/components/admin/bills/BillStatus";
import { useCustomer, useDeleteCustomer } from "@/services/customer.services";
import { formatDate, formatMoney } from "@/lib/format";
import { errorMessage } from "@/helper/errorMessage";

export default function CustomerPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const { data, isLoading } = useCustomer(id);
  const deleteCustomer = useDeleteCustomer();
  const [editing, setEditing] = useState(false);

  if (isLoading || !data) return <PageLoader />;
  const { customer, stats, bills } = data;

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
          <button type="button" onClick={() => setEditing(true)} className={buttonClass.secondary}>
            <Edit2 className="h-4 w-4" /> Edit
          </button>
          {stats.bills === 0 && bills.length === 0 && (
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

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
        <StatCard label="Total billed" value={formatMoney(stats.billed, 0)} hint={`${stats.bills} bills`} />
        <StatCard label="Received" value={formatMoney(stats.billed - stats.due, 0)} />
        <StatCard label="Due" value={formatMoney(stats.due, 0)} tone={stats.due > 0 ? "danger" : "default"} />
      </div>

      <h2 className="font-black text-[18px] mb-3">Bills</h2>
      {bills.length === 0 ? (
        <EmptyState title="No bills yet" />
      ) : (
        <div className="bg-white border border-border-light overflow-x-auto">
          <table className="w-full min-w-[640px] text-[13.5px]">
            <thead>
              <tr className="border-b border-border-light text-left font-accent text-[11px] tracking-[.08em] text-ink/60 uppercase">
                <th className="px-4 py-3">Bill</th>
                <th className="px-4 py-3">Date</th>
                <th className="px-4 py-3 text-right">Total</th>
                <th className="px-4 py-3 text-right">Due</th>
                <th className="px-4 py-3">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border-light">
              {bills.map((b) => (
                <tr key={b._id} onClick={() => router.push(`/admin/bills/${b._id}`)} className="cursor-pointer hover:bg-offwhite">
                  <td className="px-4 py-3 font-bold">{b.billNumber}</td>
                  <td className="px-4 py-3">{formatDate(b.billDate)}</td>
                  <td className="px-4 py-3 text-right tabular-nums">{formatMoney(b.total)}</td>
                  <td className={`px-4 py-3 text-right tabular-nums ${b.dueAmount > 0 ? "text-red-600 font-bold" : ""}`}>
                    {formatMoney(b.dueAmount)}
                  </td>
                  <td className="px-4 py-3">
                    <BillStatusBadge status={b.status} paymentStatus={b.paymentStatus} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <CustomerFormDialog open={editing} onOpenChange={setEditing} customer={customer} />
    </div>
  );
}
