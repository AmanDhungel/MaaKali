"use client";
import Link from "next/link";
import { useState } from "react";
import { toast } from "react-toastify";
import { POST } from "@/helper/fetcher";
import { errorMessage } from "@/helper/errorMessage";
import { FileText, Mail, Package, UserPlus } from "react-feather";
import { Badge, PageLoader, StatCard, buttonClass } from "@/components/admin/ui";
import { BillStatusBadge } from "@/components/admin/bills/BillStatus";
import { useDashboard } from "@/services/bill.services";
import { formatDate, formatMoney, formatNumber } from "@/lib/format";

/** Deletes uploaded photos that ended up unused (e.g. an abandoned form). */
function ImageCleanup() {
  const [busy, setBusy] = useState(false);
  return (
    <div className="bg-white border border-border-light px-5 py-4 flex items-center justify-between gap-4">
      <span className="text-sm">
        <span className="block font-bold">Unused photos</span>
        <span className="text-body-muted">Remove uploads no product or post uses.</span>
      </span>
      <button
        type="button"
        disabled={busy}
        className={buttonClass.secondary}
        onClick={async () => {
          setBusy(true);
          try {
            const r = await POST<{ checked: number; deleted: number }, object>("maintenance/images", {});
            toast.success(r.deleted ? `Removed ${r.deleted} unused photo${r.deleted === 1 ? "" : "s"}` : "No unused photos found");
          } catch (e) {
            toast.error(errorMessage(e));
          } finally {
            setBusy(false);
          }
        }}
      >
        {busy ? "Cleaning…" : "Clean up"}
      </button>
    </div>
  );
}

export default function DashboardPage() {
  const { data, isLoading } = useDashboard();
  if (isLoading || !data) return <PageLoader />;

  return (
    <div>
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <div className="font-accent text-[11px] tracking-[.2em] text-forest mb-2">DASHBOARD</div>
          <h1 className="text-[24px] md:text-[28px] font-black">Today at the store</h1>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link href="/admin/bills/new" className={buttonClass.primary}>
            <FileText className="h-4 w-4" /> New bill
          </Link>
          <Link href="/admin/addproduct" className={buttonClass.secondary}>
            <Package className="h-4 w-4" /> Add product
          </Link>
          <Link href="/admin/customers?new=1" className={buttonClass.secondary}>
            <UserPlus className="h-4 w-4" /> Add customer
          </Link>
        </div>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <StatCard label="Sales today" value={formatMoney(data.today.sales, 0)} hint={`${data.today.bills} bill${data.today.bills === 1 ? "" : "s"}`} />
        <StatCard label="Received today" value={formatMoney(data.today.collected, 0)} hint="Payments recorded today" />
        <StatCard label="Sales this month" value={formatMoney(data.month.sales, 0)} hint={`${data.month.bills} bill${data.month.bills === 1 ? "" : "s"}`} />
        <Link href="/admin/bills?status=due" className="block">
          <StatCard
            label="Money owed to you"
            value={formatMoney(data.dues.total, 0)}
            hint={`${data.dues.bills} bill${data.dues.bills === 1 ? "" : "s"} · ${data.dues.customers} customer${data.dues.customers === 1 ? "" : "s"}`}
            tone={data.dues.total > 0 ? "warn" : "default"}
          />
        </Link>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-[1.4fr_1fr] gap-6">
        <section className="bg-white border border-border-light">
          <div className="flex items-center justify-between px-5 py-4 border-b border-border-light">
            <h2 className="font-black text-[17px]">Recent bills</h2>
            <Link href="/admin/bills" className="text-sm font-bold text-forest">
              All bills →
            </Link>
          </div>
          {data.recentBills.length === 0 ? (
            <p className="p-5 text-sm text-body-muted">No bills yet.</p>
          ) : (
            <ul className="divide-y divide-border-light">
              {data.recentBills.map((b) => (
                <li key={b._id}>
                  <Link href={`/admin/bills/${b._id}`} className="flex items-center justify-between gap-4 px-5 py-3 hover:bg-offwhite">
                    <span className="min-w-0">
                      <span className="block font-bold">{b.billNumber}</span>
                      <span className="block text-xs text-body-muted truncate">
                        {b.customerSnapshot.name} · {formatDate(b.billDate)}
                      </span>
                    </span>
                    <span className="text-right shrink-0">
                      <span className="block font-bold tabular-nums">{formatMoney(b.total)}</span>
                      <BillStatusBadge status={b.status} paymentStatus={b.paymentStatus} />
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </section>

        <div className="flex flex-col gap-6">
          <section className="bg-white border border-border-light">
            <div className="flex items-center justify-between px-5 py-4 border-b border-border-light">
              <h2 className="font-black text-[17px]">Low on stock</h2>
              <Link href="/admin/product" className="text-sm font-bold text-forest">
                Inventory →
              </Link>
            </div>
            {data.lowStock.length === 0 ? (
              <p className="p-5 text-sm text-body-muted">Nothing is running low.</p>
            ) : (
              <ul className="divide-y divide-border-light">
                {data.lowStock.map((p) => (
                  <li key={p._id} className="flex items-center justify-between gap-3 px-5 py-2.5 text-sm">
                    <Link href={`/admin/editproduct/${p._id}`} className="font-semibold truncate hover:text-forest">
                      {p.name}
                    </Link>
                    <Badge tone={p.stockStatus === "out" ? "red" : "amber"}>
                      {p.stockStatus === "out" ? "Out" : `${formatNumber(p.stock)} ${p.unit}`}
                    </Badge>
                  </li>
                ))}
              </ul>
            )}
          </section>

          <Link href="/admin/messages" className="bg-white border border-border-light px-5 py-4 flex items-center justify-between hover:border-forest">
            <span className="flex items-center gap-3 font-bold">
              <Mail className="h-4 w-4 text-forest" /> Website messages
            </span>
            {data.unreadMessages > 0 ? <Badge tone="red">{data.unreadMessages} unread</Badge> : <Badge tone="gray">All read</Badge>}
          </Link>
          <ImageCleanup />
        </div>
      </div>
    </div>
  );
}
