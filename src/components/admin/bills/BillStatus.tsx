import { Badge } from "@/components/admin/ui";

export function BillStatusBadge({ status, paymentStatus }: { status: string; paymentStatus: string }) {
  if (status === "cancelled") return <Badge tone="gray">Cancelled</Badge>;
  if (paymentStatus === "paid") return <Badge tone="green">Paid</Badge>;
  if (paymentStatus === "partial") return <Badge tone="amber">Part paid</Badge>;
  return <Badge tone="red">Unpaid</Badge>;
}
