import { keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { DELETE, GET, PATCH, POST } from "@/helper/fetcher";
import { KEY } from "@/lib/Keys";
import type { CustomerInputValues } from "@/lib/validation";
import type { BillListItem, Customer, CustomerStats, Paged } from "@/types/billing.types";

const qs = (params: object) =>
  new URLSearchParams(
    Object.entries(params)
      .filter(([, v]) => v !== undefined && v !== "")
      .map(([k, v]) => [k, String(v)])
  ).toString();

export type CustomerRow = Customer & { stats: CustomerStats };

export const useCustomers = (params: { search?: string; withDue?: "0" | "1"; page?: number; limit?: number }, enabled = true) =>
  useQuery({
    queryKey: [KEY.Customer, "list", params],
    queryFn: () => GET<Paged<CustomerRow>>(`customers?${qs(params)}`),
    placeholderData: keepPreviousData,
    enabled,
  });

export const useCustomer = (id: string) =>
  useQuery({
    queryKey: [KEY.Customer, id],
    queryFn: () => GET<{ customer: Customer; stats: CustomerStats; bills: BillListItem[] }>(`customers/${id}`),
    enabled: !!id,
  });

function useInvalidate() {
  const client = useQueryClient();
  return () => client.invalidateQueries({ queryKey: [KEY.Customer] });
}

export const useCreateCustomer = () => {
  const invalidate = useInvalidate();
  return useMutation({
    mutationFn: (data: CustomerInputValues) => POST<Customer, CustomerInputValues>("customers", data),
    onSuccess: invalidate,
  });
};

export const useUpdateCustomer = (id: string) => {
  const invalidate = useInvalidate();
  return useMutation({
    mutationFn: (data: CustomerInputValues) => PATCH<Customer, CustomerInputValues>(`customers/${id}`, data),
    onSuccess: invalidate,
  });
};

export const useDeleteCustomer = () => {
  const invalidate = useInvalidate();
  return useMutation({ mutationFn: (id: string) => DELETE(`customers/${id}`), onSuccess: invalidate });
};
