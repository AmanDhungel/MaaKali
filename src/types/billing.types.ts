import type { AdminProduct } from "@/lib/inventory";

export interface Customer {
  _id: string;
  name: string;
  phone: string;
  email: string;
  address: string;
  pan: string;
  notes: string;
  createdAt: string;
  updatedAt: string;
}

export interface CustomerStats {
  bills: number;
  billed: number;
  due: number;
  lastBill?: string;
}

export interface BillItem {
  product?: string;
  name: string;
  unit: string;
  quantity: number;
  rate: number;
  discountPercent?: number;
  discount: number;
  amount: number;
}

export interface Payment {
  _id: string;
  amount: number;
  method: string;
  date: string;
  note?: string;
}

export interface Bill {
  _id: string;
  billNumber: string;
  billDate: string;
  customer?: string;
  customerSnapshot: { name: string; phone: string; address: string; pan: string };
  items: BillItem[];
  subtotal: number;
  discount: number;
  taxableAmount: number;
  vatRate: number;
  vatAmount: number;
  total: number;
  payments: Payment[];
  paidAmount: number;
  dueAmount: number;
  paymentStatus: "paid" | "partial" | "unpaid";
  status: "issued" | "cancelled";
  cancelReason?: string;
  cancelledAt?: string;
  notes: string;
  createdAt: string;
}

export type BillListItem = Omit<Bill, "items" | "payments"> & { itemCount: number };

export interface Paged<T> {
  items: T[];
  total: number;
  page: number;
  pages: number;
}

export interface Dashboard {
  today: { sales: number; bills: number; collected: number };
  month: { sales: number; bills: number };
  dues: { total: number; bills: number; customers: number };
  lowStock: AdminProduct[];
  recentBills: Pick<BillListItem, "_id" | "billNumber" | "billDate" | "customerSnapshot" | "total" | "dueAmount" | "paymentStatus" | "status">[];
  unreadMessages: number;
}

export const PAYMENT_METHOD_LABELS: Record<string, string> = {
  cash: "Cash",
  bank: "Bank transfer",
  esewa: "eSewa",
  khalti: "Khalti",
  fonepay: "Fonepay QR",
  cheque: "Cheque",
  other: "Other",
};
