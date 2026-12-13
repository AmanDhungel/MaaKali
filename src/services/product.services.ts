import { keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { DELETE, GET, PATCH, POST } from "@/helper/fetcher";
import { KEY } from "@/lib/Keys";
import type { AdminProduct } from "@/lib/inventory";
import type { ProductInputValues } from "@/lib/validation";

export interface ProductListParams {
  search?: string;
  category?: string;
  stock?: "all" | "in" | "low" | "out" | "untracked";
  website?: "all" | "shown" | "hidden";
  page?: number;
  limit?: number;
}

export interface ProductList {
  items: AdminProduct[];
  total: number;
  page: number;
  pages: number;
  categories: string[];
  summary: { products: number; tracked: number; out: number; low: number; costValue: number; retailValue: number };
}

export interface StockMovementRow {
  _id: string;
  change: number;
  balanceAfter: number;
  reason: string;
  note?: string;
  billNumber?: string;
  bill?: string;
  createdAt: string;
}

const query = (params: object) =>
  new URLSearchParams(
    Object.entries(params)
      .filter(([, v]) => v !== undefined && v !== "")
      .map(([k, v]) => [k, String(v)])
  ).toString();

export const useProducts = (params: ProductListParams, enabled = true) =>
  useQuery({
    queryKey: [KEY.Product, "list", params],
    queryFn: () => GET<ProductList>(`product?${query(params)}`),
    placeholderData: keepPreviousData,
    enabled,
  });

export const useProduct = (id: string) =>
  useQuery({
    queryKey: [KEY.Product, id],
    queryFn: () => GET<AdminProduct>(`product/${id}`),
    enabled: !!id,
  });

export const useStockHistory = (id: string, enabled = true) =>
  useQuery({
    queryKey: [KEY.Product, id, "stock"],
    queryFn: () => GET<StockMovementRow[]>(`product/${id}/stock`),
    enabled: !!id && enabled,
  });

function useInvalidateProducts() {
  const client = useQueryClient();
  return () => {
    client.invalidateQueries({ queryKey: [KEY.Product] });
    client.invalidateQueries({ queryKey: [KEY.Dashboard] });
  };
}

export const useCreateProduct = () => {
  const invalidate = useInvalidateProducts();
  return useMutation({
    mutationFn: (data: ProductInputValues) => POST<AdminProduct, ProductInputValues>("product", data),
    onSuccess: invalidate,
  });
};

export const useUpdateProduct = (id: string) => {
  const invalidate = useInvalidateProducts();
  return useMutation({
    mutationFn: (data: ProductInputValues) => PATCH<AdminProduct, ProductInputValues>(`product/${id}`, data),
    onSuccess: invalidate,
  });
};

export const useDeleteProduct = () => {
  const invalidate = useInvalidateProducts();
  return useMutation({
    mutationFn: (id: string) => DELETE(`product/${id}`),
    onSuccess: invalidate,
  });
};

export const useAdjustStock = (id: string) => {
  const invalidate = useInvalidateProducts();
  return useMutation({
    mutationFn: (data: { mode: "add" | "remove" | "set"; quantity: number; reason: string; note: string }) =>
      POST<{ stock: number }, typeof data>(`product/${id}/stock`, data),
    onSuccess: invalidate,
  });
};
