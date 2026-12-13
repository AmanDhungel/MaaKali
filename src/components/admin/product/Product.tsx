"use client";
import Link from "next/link";
import { useState } from "react";
import { toast } from "react-toastify";
import { Edit2, Package, Plus, Trash2 } from "react-feather";
import AdminPageHeader from "@/components/admin/AdminPageHeader";
import {
  Badge,
  ConfirmButton,
  EmptyState,
  PageLoader,
  Pagination,
  SearchInput,
  StatCard,
  buttonClass,
  inputClass,
} from "@/components/admin/ui";
import StockDialog from "./StockDialog";
import { useDeleteProduct, useProducts, type ProductListParams } from "@/services/product.services";
import type { AdminProduct } from "@/lib/inventory";
import { errorMessage } from "@/helper/errorMessage";
import { formatMoney, formatNumber } from "@/lib/format";

function StockCell({ p }: { p: AdminProduct }) {
  if (p.stockStatus === "untracked") return <Badge tone="gray">Not tracked</Badge>;
  const tone = p.stockStatus === "out" ? "red" : p.stockStatus === "low" ? "amber" : "green";
  const label = p.stockStatus === "out" ? "Out" : p.stockStatus === "low" ? "Low" : "In stock";
  return (
    <div className="flex items-center gap-2">
      <span className="font-bold tabular-nums">
        {formatNumber(p.stock)} <span className="text-body-muted font-normal text-xs">{p.unit}</span>
      </span>
      <Badge tone={tone}>{label}</Badge>
    </div>
  );
}

/** Inventory: every product with its stock level, price and website status. */
const Product = () => {
  const [params, setParams] = useState<ProductListParams>({ page: 1, limit: 25, stock: "all", website: "all" });
  const { data, isLoading, isFetching } = useProducts(params);
  const deleteProduct = useDeleteProduct();
  const [stockFor, setStockFor] = useState<AdminProduct | null>(null);

  const set = (patch: Partial<ProductListParams>) => setParams((p) => ({ ...p, page: 1, ...patch }));
  const s = data?.summary;

  return (
    <div>
      <AdminPageHeader
        eyebrow="INVENTORY"
        title="Products & stock"
        action={{ label: "Add product", href: "/admin/addproduct", icon: <Plus className="h-4 w-4" /> }}
      />

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <StatCard label="Products" value={formatNumber(s?.products)} hint={`${formatNumber(s?.tracked)} with stock tracking`} />
        <button type="button" className="text-left" onClick={() => set({ stock: "low" })}>
          <StatCard label="Low stock" value={formatNumber(s?.low)} hint="At or below alert level" tone={s?.low ? "warn" : "default"} />
        </button>
        <button type="button" className="text-left" onClick={() => set({ stock: "out" })}>
          <StatCard label="Out of stock" value={formatNumber(s?.out)} hint="Tap to see them" tone={s?.out ? "danger" : "default"} />
        </button>
        <StatCard
          label="Stock value"
          value={formatMoney(s?.costValue || s?.retailValue, 0)}
          hint={s?.costValue ? "At cost price" : "At selling price (add cost prices for cost value)"}
        />
      </div>

      <div className="flex flex-wrap gap-3 mb-4">
        <SearchInput value={params.search ?? ""} onChange={(search) => set({ search })} placeholder="Search name, brand, SKU or category" />
        <select value={params.category ?? ""} onChange={(e) => set({ category: e.target.value })} className={`${inputClass()} w-auto`}>
          <option value="">All categories</option>
          {data?.categories.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>
        <select
          value={params.stock}
          onChange={(e) => set({ stock: e.target.value as ProductListParams["stock"] })}
          className={`${inputClass()} w-auto`}
        >
          <option value="all">All stock levels</option>
          <option value="in">In stock</option>
          <option value="low">Low stock</option>
          <option value="out">Out of stock</option>
          <option value="untracked">Not tracked</option>
        </select>
        <select
          value={params.website}
          onChange={(e) => set({ website: e.target.value as ProductListParams["website"] })}
          className={`${inputClass()} w-auto`}
        >
          <option value="all">Website: all</option>
          <option value="shown">Shown on website</option>
          <option value="hidden">Stock only (hidden)</option>
        </select>
      </div>

      {isLoading ? (
        <PageLoader />
      ) : !data?.items.length ? (
        <EmptyState
          title="No products found"
          text={params.search || params.category || params.stock !== "all" ? "Try clearing the filters." : "Add your first product to start tracking stock."}
          action={
            <Link href="/admin/addproduct" className={buttonClass.primary}>
              Add product
            </Link>
          }
        />
      ) : (
        <>
          <div className={`bg-white border border-border-light overflow-x-auto transition-opacity ${isFetching ? "opacity-70" : ""}`}>
            <table className="w-full min-w-[860px] text-[13.5px]">
              <thead>
                <tr className="border-b border-border-light text-left font-accent text-[11px] tracking-[.08em] text-ink/60 uppercase">
                  <th className="px-4 py-3">Product</th>
                  <th className="px-4 py-3">Category</th>
                  <th className="px-4 py-3 text-right">Price</th>
                  <th className="px-4 py-3">Stock</th>
                  <th className="px-4 py-3">Website</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border-light">
                {data.items.map((p) => (
                  <tr key={p._id} className="hover:bg-offwhite">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <div className="w-11 h-11 bg-offwhite border border-border-light shrink-0 overflow-hidden flex items-center justify-center">
                          {p.image ? (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img src={p.image} alt="" className="w-full h-full object-cover" />
                          ) : (
                            <Package className="h-4 w-4 text-body-muted" />
                          )}
                        </div>
                        <div className="min-w-0">
                          <div className="font-bold text-ink truncate max-w-[280px]">{p.name}</div>
                          <div className="text-xs text-body-muted">
                            {[p.brand, p.sku && `SKU ${p.sku}`].filter(Boolean).join(" · ")}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-body-muted">{p.category}</td>
                    <td className="px-4 py-3 text-right font-semibold tabular-nums">{formatMoney(p.price)}</td>
                    <td className="px-4 py-3">
                      <StockCell p={p} />
                    </td>
                    <td className="px-4 py-3">
                      {p.published ? <Badge tone="blue">Shown</Badge> : <Badge tone="gray">Hidden</Badge>}
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex justify-end gap-2">
                        {p.stock !== null && (
                          <button type="button" className={buttonClass.small} onClick={() => setStockFor(p)}>
                            ± Stock
                          </button>
                        )}
                        <Link href={`/admin/editproduct/${p._id}`} className={buttonClass.small}>
                          <Edit2 className="h-3.5 w-3.5" /> Edit
                        </Link>
                        <ConfirmButton
                          label={<Trash2 className="h-3.5 w-3.5" />}
                          title="Delete this product?"
                          description={`"${p.name}" will be removed from inventory and the website, and its photo deleted from Cloudinary. Existing bills keep their copy of it.`}
                          onConfirm={async () => {
                            try {
                              await deleteProduct.mutateAsync(p._id);
                              toast.success("Product deleted");
                            } catch (e) {
                              toast.error(errorMessage(e));
                            }
                          }}
                        />
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <Pagination page={data.page} pages={data.pages} total={data.total} onPage={(page) => setParams((p) => ({ ...p, page }))} />
        </>
      )}

      {stockFor && (
        <StockDialog
          // Use the refreshed row so the dialog shows the new count after saving.
          product={data?.items.find((i) => i._id === stockFor._id) ?? stockFor}
          open={!!stockFor}
          onOpenChange={(o) => !o && setStockFor(null)}
        />
      )}
    </div>
  );
};

export default Product;
