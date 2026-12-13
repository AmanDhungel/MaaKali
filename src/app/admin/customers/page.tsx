"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { UserPlus } from "react-feather";
import { EmptyState, PageLoader, Pagination, SearchInput, Switch, buttonClass } from "@/components/admin/ui";
import CustomerFormDialog from "@/components/admin/customers/CustomerFormDialog";
import { useCustomers } from "@/services/customer.services";
import { formatDate, formatMoney } from "@/lib/format";

export default function CustomersPage() {
  const router = useRouter();
  const [search, setSearch] = useState("");
  const [withDue, setWithDue] = useState(false);
  const [page, setPage] = useState(1);
  const [adding, setAdding] = useState(false);
  const { data, isLoading, isFetching } = useCustomers({ search, withDue: withDue ? "1" : "0", page, limit: 25 });

  // /admin/customers?new=1 (from the dashboard) opens the add form.
  useEffect(() => {
    if (new URLSearchParams(window.location.search).get("new") === "1") setAdding(true);
  }, []);

  return (
    <div>
      <div className="mb-6 flex items-end justify-between gap-4 flex-wrap">
        <div>
          <div className="font-accent text-[11px] tracking-[.2em] text-forest mb-2">BILLING</div>
          <h1 className="text-[24px] md:text-[28px] font-black">Customers</h1>
        </div>
        <button type="button" onClick={() => setAdding(true)} className={buttonClass.primary}>
          <UserPlus className="h-4 w-4" /> Add customer
        </button>
      </div>

      <div className="flex flex-wrap items-center gap-4 mb-4">
        <SearchInput
          value={search}
          onChange={(v) => {
            setSearch(v);
            setPage(1);
          }}
          placeholder="Search name, phone, address or PAN"
        />
        <Switch
          checked={withDue}
          onChange={(v) => {
            setWithDue(v);
            setPage(1);
          }}
          label="Only customers who owe money"
        />
      </div>

      {isLoading ? (
        <PageLoader />
      ) : !data?.items.length ? (
        <EmptyState
          title={search || withDue ? "No customers match" : "No customers yet"}
          text="Customers are added here, or when you save a bill for a new customer."
          action={
            <button type="button" onClick={() => setAdding(true)} className={buttonClass.primary}>
              Add customer
            </button>
          }
        />
      ) : (
        <>
          <div className={`bg-white border border-border-light overflow-x-auto ${isFetching ? "opacity-70" : ""}`}>
            <table className="w-full min-w-[760px] text-[13.5px]">
              <thead>
                <tr className="border-b border-border-light text-left font-accent text-[11px] tracking-[.08em] text-ink/60 uppercase">
                  <th className="px-4 py-3">Customer</th>
                  <th className="px-4 py-3">Address</th>
                  <th className="px-4 py-3 text-right">Bills</th>
                  <th className="px-4 py-3 text-right">Billed</th>
                  <th className="px-4 py-3 text-right">Due</th>
                  <th className="px-4 py-3">Last bill</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border-light">
                {data.items.map((c) => (
                  <tr key={c._id} onClick={() => router.push(`/admin/customers/${c._id}`)} className="cursor-pointer hover:bg-offwhite">
                    <td className="px-4 py-3">
                      <Link href={`/admin/customers/${c._id}`} onClick={(e) => e.stopPropagation()} className="font-bold">
                        {c.name}
                      </Link>
                      <div className="text-xs text-body-muted">{c.phone}</div>
                    </td>
                    <td className="px-4 py-3 text-body-muted">{c.address}</td>
                    <td className="px-4 py-3 text-right tabular-nums">{c.stats.bills}</td>
                    <td className="px-4 py-3 text-right tabular-nums">{formatMoney(c.stats.billed)}</td>
                    <td className={`px-4 py-3 text-right tabular-nums ${c.stats.due > 0 ? "text-red-600 font-bold" : ""}`}>
                      {formatMoney(c.stats.due)}
                    </td>
                    <td className="px-4 py-3 text-body-muted">{c.stats.lastBill ? formatDate(c.stats.lastBill) : "–"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <Pagination page={data.page} pages={data.pages} total={data.total} onPage={setPage} />
        </>
      )}

      <CustomerFormDialog open={adding} onOpenChange={setAdding} onSaved={(c) => router.push(`/admin/customers/${c._id}`)} />
    </div>
  );
}
