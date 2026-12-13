"use client";
import { useRouter } from "next/navigation";
import { FormProvider, useForm } from "react-hook-form";
import { toast } from "react-toastify";
import { zodResolver } from "@hookform/resolvers/zod";
import ProductForm from "./ProductForm";
import AdminPageHeader from "@/components/admin/AdminPageHeader";
import { buttonClass } from "@/components/admin/ui";
import { ProductInput, type ProductInputData, type ProductInputValues } from "@/lib/validation";
import { useCreateProduct } from "@/services/product.services";
import { errorMessage } from "@/helper/errorMessage";

export const EMPTY_PRODUCT: ProductInputValues = {
  name: "",
  brand: "",
  category: "",
  sku: "",
  unit: "pcs",
  price: "",
  originalPrice: "",
  costPrice: "",
  trackStock: true,
  stock: 0,
  lowStockAt: 5,
  inStock: true,
  published: false,
  isProductNew: false,
  images: [],
  description: "",
  features: [],
  specifications: "",
};

const AddProduct = () => {
  const router = useRouter();
  const create = useCreateProduct();
  const form = useForm<ProductInputValues, unknown, ProductInputData>({
    resolver: zodResolver(ProductInput),
    defaultValues: EMPTY_PRODUCT,
  });

  const onSubmit = (data: ProductInputData) =>
    create.mutate(data, {
      onSuccess: () => {
        toast.success("Product added");
        router.push("/admin/product");
      },
      onError: (e) => toast.error(errorMessage(e)),
    });

  return (
    <div>
      <AdminPageHeader eyebrow="INVENTORY" title="Add product" />
      <FormProvider {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)}>
          <ProductForm />
          <div className="mt-6 flex gap-3">
            <button type="submit" disabled={create.isPending} className={buttonClass.primary}>
              {create.isPending ? "Saving…" : "Save product"}
            </button>
            <button type="button" className={buttonClass.secondary} onClick={() => router.push("/admin/product")}>
              Cancel
            </button>
          </div>
        </form>
      </FormProvider>
    </div>
  );
};

export default AddProduct;
