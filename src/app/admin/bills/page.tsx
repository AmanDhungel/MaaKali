"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Plus } from "react-feather";
import AdminPageHeader from "@/components/admin/AdminPageHeader";
import { EmptyState, PageLoader, Pagination, SearchInput, buttonClass, inputClass } from "@/components/admin/ui";
import { BillStatusBadge } from "@/components/admin/bills/BillStatus";
import { useBills, type BillListParams } from "@/services/bill.services";
import { formatDate, formatMoney } from "@/lib/format";

const TABS: { value: NonNullable<BillListParams["status"]>; label: string }[] = [
  { value: "all", label: "All" },
  { value: "due", label: "Money due" },
  { value: "paid", label: "Paid" },
  { value: "partial", label: "Part paid" },
  { value: "unpaid", label: "Unpaid" },
  { value: "cancelled", label: "Cancelled" },
];

export default function BillsPage() {
  const router = useRouter();
  const [params, setParams] = useState<BillListParams>({ status: "all", page: 1, limit: 25 });
  const { data, isLoading, isFetching } = useBills(params);
  const set = (patch: Partial<BillListParams>) => setParams((p) => ({ ...p, page: 1, ...patch }));

  // Deep links such as /admin/bills?status=due from the dashboard.
  useEffect(() => {
    const status = new URLSearchParams(window.location.search).get("status");
    if (status && TABS.some((t) => t.value === status)) set({ status: status as BillListParams["status"] });
  }, []);

  return (
    <div>
      <AdminPageHeader
        eyebrow="BILLING"
        title="Bills"
        action={{ label: "New bill", href: "/admin/bills/new", icon: <Plus className="h-4 w-4" /> }}
      />

      <div className="flex flex-wrap gap-1 mb-4 border-b border-border-light">
        {TABS.map((t) => (
          <button
            key={t.value}
            type="button"
            onClick={() => set({ status: t.value })}
            className={`px-4 py-2.5 text-sm font-bold -mb-px border-b-2 transition-colors ${
              params.status === t.value ? "border-forest text-forest" : "border-transparent text-body-muted hover:text-ink"
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      <div className="flex flex-wrap gap-3 mb-4">
        <SearchInput value={params.search ?? ""} onChange={(search) => set({ search })} placeholder="Search bill number, customer or phone" />
        <label className="flex items-center gap-2 text-sm text-body-muted">
          From
          <input type="date" value={params.from ?? ""} onChange={(e) => set({ from: e.target.value })} className={inputClass(false, false)} />
        </label>
        <label className="flex items-center gap-2 text-sm text-body-muted">
          To
          <input type="date" value={params.to ?? ""} onChange={(e) => set({ to: e.target.value })} className={inputClass(false, false)} />
        </label>
      </div>

      {data && params.status !== "cancelled" && (
        <div className="flex flex-wrap gap-x-8 gap-y-1 bg-white border border-border-light px-5 py-3 mb-4 text-sm">
          <span>
            <span className="text-body-muted">Billed</span> <strong>{formatMoney(data.sums.total)}</strong>
          </span>
          <span>
            <span className="text-body-muted">Received</span> <strong className="text-forest">{formatMoney(data.sums.paid)}</strong>
          </span>
          <span>
            <span className="text-body-muted">Due</span> <strong className="text-red-600">{formatMoney(data.sums.due)}</strong>
          </span>
        </div>
      )}

      {isLoading ? (
        <PageLoader />
      ) : !data?.items.length ? (
        <EmptyState
          title="No bills found"
          text={params.search || params.from || params.to || params.status !== "all" ? "Try other filters." : "Create your first bill."}
          action={
            <Link href="/admin/bills/new" className={buttonClass.primary}>
              New bill
            </Link>
          }
        />
      ) : (
        <>
          <div className={`bg-white border border-border-light overflow-x-auto ${isFetching ? "opacity-70" : ""}`}>
            <table className="w-full min-w-[820px] text-[13.5px]">
              <thead>
                <tr className="border-b border-border-light text-left font-accent text-[11px] tracking-[.08em] text-ink/60 uppercase">
                  <th className="px-4 py-3">Bill</th>
                  <th className="px-4 py-3">Date</th>
                  <th className="px-4 py-3">Customer</th>
                  <th className="px-4 py-3 text-right">Total</th>
                  <th className="px-4 py-3 text-right">Paid</th>
                  <th className="px-4 py-3 text-right">Due</th>
                  <th className="px-4 py-3">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border-light">
                {data.items.map((b) => (
                  <tr
                    key={b._id}
                    onClick={() => router.push(`/admin/bills/${b._id}`)}
                    className={`cursor-pointer hover:bg-offwhite ${b.status === "cancelled" ? "text-body-muted" : ""}`}
                  >
                    <td className="px-4 py-3 font-bold">
                      <Link href={`/admin/bills/${b._id}`} onClick={(e) => e.stopPropagation()}>
                        {b.billNumber}
                      </Link>
                      <div className="text-xs font-normal text-body-muted">{b.itemCount} item{b.itemCount === 1 ? "" : "s"}</div>
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap">{formatDate(b.billDate)}</td>
                    <td className="px-4 py-3">
                      <div className="font-semibold">{b.customerSnapshot.name}</div>
                      <div className="text-xs text-body-muted">{b.customerSnapshot.phone}</div>
                    </td>
                    <td className="px-4 py-3 text-right tabular-nums font-semibold">
                      {formatMoney(b.netTotal ?? b.total)}
                      {(b.returnedAmount ?? 0) > 0 && (
                        <div className="text-xs font-normal text-body-muted">after {formatMoney(b.returnedAmount)} returned</div>
                      )}
                    </td>
                    <td className="px-4 py-3 text-right tabular-nums">{formatMoney(b.paidAmount)}</td>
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
          <Pagination page={data.page} pages={data.pages} total={data.total} onPage={(page) => setParams((p) => ({ ...p, page }))} />
        </>
      )}
    </div>
  );
}
