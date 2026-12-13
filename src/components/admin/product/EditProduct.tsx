"use client";
import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { FormProvider, useForm } from "react-hook-form";
import { toast } from "react-toastify";
import { zodResolver } from "@hookform/resolvers/zod";
import ProductForm from "./ProductForm";
import StockDialog from "./StockDialog";
import AdminPageHeader from "@/components/admin/AdminPageHeader";
import { Badge, PageLoader, buttonClass } from "@/components/admin/ui";
import { ProductInput, type ProductInputData, type ProductInputValues } from "@/lib/validation";
import { useProduct, useUpdateProduct } from "@/services/product.services";
import { errorMessage } from "@/helper/errorMessage";
import { formatNumber } from "@/lib/format";

const EditProduct = () => {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const { data: product, isLoading } = useProduct(id);
  const update = useUpdateProduct(id);
  const [stockOpen, setStockOpen] = useState(false);
  const form = useForm<ProductInputValues, unknown, ProductInputData>({ resolver: zodResolver(ProductInput) });

  useEffect(() => {
    if (!product) return;
    form.reset({
      name: product.name,
      brand: product.brand,
      category: product.category,
      sku: product.sku,
      unit: product.unit,
      price: product.price,
      originalPrice: product.originalPrice ?? "",
      costPrice: product.costPrice ?? "",
      trackStock: product.stock !== null,
      stock: product.stock ?? 0,
      lowStockAt: product.lowStockAt,
      inStock: product.inStock,
      published: product.published,
      isProductNew: product.isProductNew,
      images: product.images,
      description: product.description,
      features: product.features,
      specifications: product.specifications,
    });
  }, [product, form]);

  const onSubmit = (data: ProductInputData) =>
    update.mutate(data, {
      onSuccess: () => {
        toast.success("Product saved");
        router.push("/admin/product");
      },
      onError: (e) => toast.error(errorMessage(e)),
    });

  if (isLoading || !product) return <PageLoader />;

  return (
    <div>
      <AdminPageHeader eyebrow="INVENTORY" title={`Edit: ${product.name}`} />
      {product.stock !== null && (
        <div className="bg-white border border-border-light p-4 mb-6 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <span className="text-sm text-body-muted">In stock</span>
            <span className="text-[22px] font-black">
              {formatNumber(product.stock)} <span className="text-sm text-body-muted">{product.unit}</span>
            </span>
            {product.stockStatus === "low" && <Badge tone="amber">Low</Badge>}
            {product.stockStatus === "out" && <Badge tone="red">Out of stock</Badge>}
          </div>
          <button type="button" className={buttonClass.secondary} onClick={() => setStockOpen(true)}>
            ± Adjust stock / history
          </button>
        </div>
      )}
      <FormProvider {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)}>
          <ProductForm stockAlreadyTracked={product.stock !== null} />
          <div className="mt-6 flex gap-3">
            <button type="submit" disabled={update.isPending} className={buttonClass.primary}>
              {update.isPending ? "Saving…" : "Save changes"}
            </button>
            <button type="button" className={buttonClass.secondary} onClick={() => router.push("/admin/product")}>
              Cancel
            </button>
          </div>
        </form>
      </FormProvider>
      {product.stock !== null && <StockDialog product={product} open={stockOpen} onOpenChange={setStockOpen} />}
    </div>
  );
};

export default EditProduct;
