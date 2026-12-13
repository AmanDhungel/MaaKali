import type { Metadata } from "next";
import BillView from "@/components/admin/bills/BillView";

export const metadata: Metadata = { title: "Bill" };

export default function BillPage() {
  return <BillView />;
}
