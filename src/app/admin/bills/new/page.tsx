import { Suspense } from "react";
import type { Metadata } from "next";
import BillEditor from "@/components/admin/bills/BillEditor";
import { PageLoader } from "@/components/admin/ui";

export const metadata: Metadata = { title: "New bill" };

export default function NewBillPage() {
  return (
    <Suspense fallback={<PageLoader />}>
      <BillEditor />
    </Suspense>
  );
}
