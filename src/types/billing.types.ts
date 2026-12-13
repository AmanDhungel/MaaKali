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
  receipt?: string;
}

export interface BillReturn {
  _id: string;
  date: string;
  items: { index: number; product?: string; name: string; unit: string; quantity: number; unitPrice: number; amount: number }[];
  subtotal: number;
  discount: number;
  vatAmount: number;
  total: number;
  refundAmount: number;
  refundMethod: string;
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
  returns?: BillReturn[];
  returnedAmount?: number;
  refundedAmount?: number;
  netTotal?: number;
  paidAmount: number;
  dueAmount: number;
  paymentStatus: "paid" | "partial" | "unpaid";
  status: "issued" | "cancelled";
  cancelReason?: string;
  cancelledAt?: string;
  notes: string;
  createdAt: string;
}

export type BillListItem = Omit<Bill, "items" | "payments" | "returns"> & { itemCount: number };

/** GET /api/customers/[id] */
export interface CustomerLedger {
  customer: Customer;
  stats: { bills: number; billed: number; received: number; returned: number; due: number };
  bills: {
    _id: string;
    billNumber: string;
    billDate: string;
    status: "issued" | "cancelled";
    paymentStatus: string;
    itemCount: number;
    total: number;
    returnedAmount: number;
    netTotal: number;
    paidAmount: number;
    dueAmount: number;
  }[];
  payments: {
    id: string;
    date: string;
    amount: number;
    method: string;
    note: string;
    bills: { billId: string; billNumber: string; amount: number; cancelled: boolean }[];
  }[];
  returns: {
    id: string;
    date: string;
    billId: string;
    billNumber: string;
    items: BillReturn["items"];
    total: number;
    refundAmount: number;
    refundMethod?: string;
    note: string;
    cancelled: boolean;
  }[];
  statement: {
    date: string;
    type: "bill" | "payment" | "return" | "refund";
    ref: string;
    billId?: string;
    description: string;
    debit: number;
    credit: number;
    balance: number;
  }[];
}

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
