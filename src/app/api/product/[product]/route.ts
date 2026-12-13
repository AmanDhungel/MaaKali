import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import connectionDB from "@/connectDB/connectionDB";
import Product from "@/models/Product";
import StockMovement from "@/models/StockMovement";
import { getAdmin } from "@/lib/auth";
import { invalidId, isObjectId, notFound, readJson } from "@/lib/http";
import { ProductInput } from "@/lib/validation";
import { errorResponse, HttpError, withTransaction } from "@/lib/db";
import { productFields, productImages, toAdminProduct, type ProductDoc } from "@/lib/inventory";
import { currentProductSlug } from "@/lib/content";
import { deleteImagesIfUnused } from "@/lib/cloudinary";

type Params = { params: Promise<{ product: string }> };

export async function GET(_req: Request, { params }: Params) {
  const admin = await getAdmin();
  if ("response" in admin) return admin.response;
  const { product } = await params;
  if (!isObjectId(product)) return invalidId();
  try {
    await connectionDB();
    const doc = await Product.findById(product).lean<ProductDoc>();
    if (!doc) return notFound("Product");
    return NextResponse.json(toAdminProduct(doc));
  } catch (error) {
    return errorResponse(error, "product get");
  }
}

export async function PATCH(req: Request, { params }: Params) {
  const admin = await getAdmin();
  if ("response" in admin) return admin.response;
  const { product } = await params;
  if (!isObjectId(product)) return invalidId();
  const body = await readJson(req, ProductInput, 50_000);
  if (!body.ok) return body.response;
  const input = body.data;

  try {
    await connectionDB();
    // Freeze the product's current URL before a rename can change it.
    const frozenSlug = await currentProductSlug(product);
    const { before, after } = await withTransaction(async (session) => {
      const existing = await Product.findById(product).session(session);
      if (!existing) throw new HttpError(404, "Product not found.");
      const before = existing.toObject() as ProductDoc;
      const wasTracked = existing.stock !== null && existing.stock !== undefined;

      existing.set(productFields(input));
      if (!existing.slug && frozenSlug) existing.slug = frozenSlug;

      // Quantities change only through stock adjustments and bills. Here
      // tracking can be switched on (with an opening count) or off.
      if (!input.trackStock) {
        existing.stock = null;
      } else if (!wasTracked) {
        existing.stock = input.stock;
        if (input.stock > 0) {
          await StockMovement.create(
            [
              {
                product: existing._id,
                productName: existing.name,
                change: input.stock,
                balanceAfter: input.stock,
                reason: "initial",
                note: "Stock tracking started",
                createdBy: admin.userId,
              },
            ],
            { session }
          );
        }
      }
      await existing.save({ session });
      return { before, after: existing.toObject() as ProductDoc };
    });

    // Photos removed or replaced in this edit.
    const kept = new Set(productImages(after));
    const removed = productImages(before).filter((url) => !kept.has(url));
    if (removed.length) await deleteImagesIfUnused(removed, { productId: product });
    revalidatePath("/", "layout");
    return NextResponse.json(toAdminProduct(after));
  } catch (error) {
    return errorResponse(error, "product update");
  }
}

export async function DELETE(_req: Request, { params }: Params) {
  const admin = await getAdmin();
  if ("response" in admin) return admin.response;
  const { product } = await params;
  if (!isObjectId(product)) return invalidId();
  try {
    await connectionDB();
    const deleted = await Product.findByIdAndDelete(product).lean<ProductDoc>();
    if (!deleted) return notFound("Product");
    // Bills keep their own copy of item names and prices, and the stock
    // history keeps the product name, so both stay readable.
    await deleteImagesIfUnused(productImages(deleted), { productId: product });
    revalidatePath("/", "layout");
    return NextResponse.json({ message: "Product deleted" });
  } catch (error) {
    return errorResponse(error, "product delete");
  }
}
