import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import connectionDB from "@/connectDB/connectionDB";
import Product from "@/models/Product";
import StockMovement from "@/models/StockMovement";
import { getAdmin } from "@/lib/auth";
import { invalidId, isObjectId, readJson } from "@/lib/http";
import { StockAdjustInput } from "@/lib/validation";
import { errorResponse, HttpError, withTransaction } from "@/lib/db";
import { moveStock } from "@/lib/inventory";

type Params = { params: Promise<{ product: string }> };

/** Stock history of one product, newest first. */
export async function GET(_req: Request, { params }: Params) {
  const admin = await getAdmin();
  if ("response" in admin) return admin.response;
  const { product } = await params;
  if (!isObjectId(product)) return invalidId();
  try {
    await connectionDB();
    const movements = await StockMovement.find({ product })
      .sort({ createdAt: -1 })
      .limit(100)
      .lean();
    return NextResponse.json(movements);
  } catch (error) {
    return errorResponse(error, "stock history");
  }
}

/** Restock, remove (damaged / adjustment) or set an exact count. */
export async function POST(req: Request, { params }: Params) {
  const admin = await getAdmin();
  if ("response" in admin) return admin.response;
  const { product } = await params;
  if (!isObjectId(product)) return invalidId();
  const body = await readJson(req, StockAdjustInput, 2_000);
  if (!body.ok) return body.response;
  const { mode, quantity, reason, note } = body.data;

  try {
    const stock = await withTransaction(async (session) => {
      const current = await Product.findById(product).select("stock").session(session).lean<{ stock?: number | null }>();
      if (!current) throw new HttpError(404, "Product not found.");
      if (current.stock === null || current.stock === undefined) {
        throw new HttpError(400, "Turn on stock tracking for this product first.");
      }
      const change = mode === "add" ? quantity : mode === "remove" ? -quantity : quantity - current.stock;
      if (change === 0) return current.stock;
      return moveStock(session, {
        productId: product,
        change,
        reason: mode === "add" ? "restock" : reason,
        note,
        userId: admin.userId,
      });
    });
    revalidatePath("/", "layout");
    return NextResponse.json({ stock });
  } catch (error) {
    return errorResponse(error, "stock adjust");
  }
}
