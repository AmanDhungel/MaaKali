import { keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { GET, POST } from "@/helper/fetcher";
import { KEY } from "@/lib/Keys";
import type { BillInputValues } from "@/lib/validation";
import type { Bill, BillListItem, Dashboard, Paged } from "@/types/billing.types";

const qs = (params: object) =>
  new URLSearchParams(
    Object.entries(params)
      .filter(([, v]) => v !== undefined && v !== "")
      .map(([k, v]) => [k, String(v)])
  ).toString();

export interface BillListParams {
  search?: string;
  status?: "all" | "paid" | "partial" | "unpaid" | "due" | "cancelled";
  customer?: string;
  from?: string;
  to?: string;
  page?: number;
  limit?: number;
}

export const useBills = (params: BillListParams) =>
  useQuery({
    queryKey: [KEY.Bill, "list", params],
    queryFn: () =>
      GET<Paged<BillListItem> & { sums: { total: number; paid: number; due: number } }>(`bills?${qs(params)}`),
    placeholderData: keepPreviousData,
  });

export const useBill = (id: string) =>
  useQuery({ queryKey: [KEY.Bill, id], queryFn: () => GET<Bill>(`bills/${id}`), enabled: !!id });

export const useDashboard = () =>
  useQuery({ queryKey: [KEY.Dashboard], queryFn: () => GET<Dashboard>("dashboard"), refetchInterval: 60_000 });

/** Bills change stock, customer balances and the dashboard. */
function useInvalidateAll() {
  const client = useQueryClient();
  return () => {
    for (const key of [KEY.Bill, KEY.Product, KEY.Customer, KEY.Dashboard]) {
      client.invalidateQueries({ queryKey: [key] });
    }
  };
}

export const useCreateBill = () => {
  const invalidate = useInvalidateAll();
  return useMutation({
    mutationFn: (data: BillInputValues) => POST<Bill, BillInputValues>("bills", data),
    onSuccess: invalidate,
  });
};

export const useAddPayment = (id: string) => {
  const invalidate = useInvalidateAll();
  return useMutation({
    mutationFn: (data: { amount: number; method: string; note: string }) =>
      POST<Bill, typeof data>(`bills/${id}/payments`, data),
    onSuccess: invalidate,
  });
};

/** Take items back against this bill (valued at the bill's prices). */
export const useReturnItems = (id: string) => {
  const invalidate = useInvalidateAll();
  return useMutation({
    mutationFn: (data: { items: { index: number; quantity: number }[]; refundMethod: string; note: string }) =>
      POST<{ bill: Bill; returnTotal: number; refundAmount: number }, typeof data>(`bills/${id}/returns`, data),
    onSuccess: invalidate,
  });
};

export const useCancelBill = (id: string) => {
  const invalidate = useInvalidateAll();
  return useMutation({
    mutationFn: (data: { reason: string }) => POST<Bill, typeof data>(`bills/${id}/cancel`, data),
    onSuccess: invalidate,
  });
};
