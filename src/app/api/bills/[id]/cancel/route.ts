import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import Bill from "@/models/Bill";
import Product from "@/models/Product";
import { getAdmin } from "@/lib/auth";
import { invalidId, isObjectId, readJson } from "@/lib/http";
import { CancelInput } from "@/lib/validation";
import { errorResponse, HttpError, withTransaction } from "@/lib/db";
import { moveStock } from "@/lib/inventory";
import { returnedQuantity, round2 } from "@/lib/billMath";

/**
 * Cancel a bill and put its stock-linked items back into stock. The bill
 * stays on record (marked cancelled) so bill numbers never have gaps.
 */
export async function POST(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const admin = await getAdmin();
  if ("response" in admin) return admin.response;
  const { id } = await params;
  if (!isObjectId(id)) return invalidId();
  const body = await readJson(req, CancelInput, 2_000);
  if (!body.ok) return body.response;

  try {
    const bill = await withTransaction(async (session) => {
      const doc = await Bill.findById(id).session(session);
      if (!doc) throw new HttpError(404, "Bill not found.");
      if (doc.status === "cancelled") throw new HttpError(400, "This bill is already cancelled.");

      const plain = doc.toObject();
      for (const [index, item] of doc.items.entries()) {
        if (!item.product) continue;
        // Products deleted since the sale have no stock to restore.
        if (!(await Product.exists({ _id: item.product }).session(session))) continue;
        // Items already returned went back into stock with the return.
        const stillOut = round2(item.quantity - returnedQuantity(plain, index));
        if (stillOut <= 0) continue;
        await moveStock(session, {
          productId: String(item.product),
          change: stillOut,
          reason: "sale-cancelled",
          userId: admin.userId,
          note: body.data.reason,
          bill: { id, number: doc.billNumber },
        });
      }

      doc.status = "cancelled";
      doc.cancelReason = body.data.reason;
      doc.cancelledAt = new Date();
      doc.cancelledBy = admin.userId;
      doc.dueAmount = 0;
      await doc.save({ session });
      return doc.toObject();
    });
    // Stock was put back: refresh product availability shown on the website.
    if (bill.items.some((i: { product?: unknown }) => i.product)) revalidatePath("/", "layout");
    return NextResponse.json(bill);
  } catch (error) {
    return errorResponse(error, "bill cancel");
  }
}
