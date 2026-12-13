// Server-side helpers shared by the product and stock APIs.
import type { ClientSession } from "mongoose";
import Product from "@/models/Product";
import StockMovement, { type StockReason } from "@/models/StockMovement";
import { HttpError } from "@/lib/db";
import type { ProductInputData } from "@/lib/validation";

export interface ProductDoc {
  _id: { toString(): string };
  name: string;
  brand?: string;
  category: string;
  sku?: string;
  unit?: string;
  price: number;
  originalPrice?: number;
  costPrice?: number;
  stock?: number | null;
  lowStockAt?: number;
  published?: boolean;
  image?: string;
  images?: string[];
  description?: string;
  features?: string[] | string;
  specifications?: string;
  inStock?: string;
  isProductNew?: string;
  slug?: string;
  createdAt?: Date;
  updatedAt?: Date;
}

/** All photos of a product, main first (older records only have "image"). */
export function productImages(p: Pick<ProductDoc, "image" | "images">): string[] {
  const list = p.images?.length ? p.images : p.image ? [p.image] : [];
  return list.filter(Boolean).map((u) => u.replace(/^http:\/\//, "https://"));
}

export type StockStatus = "untracked" | "out" | "low" | "in";

export function stockStatus(p: Pick<ProductDoc, "stock" | "lowStockAt">): StockStatus {
  if (p.stock === null || p.stock === undefined) return "untracked";
  if (p.stock <= 0) return "out";
  if (p.stock <= (p.lowStockAt ?? 5)) return "low";
  return "in";
}

/** Shape sent to the admin UI (legacy fields normalised). */
export function toAdminProduct(p: ProductDoc) {
  return {
    _id: p._id.toString(),
    name: p.name,
    brand: p.brand ?? "",
    category: p.category,
    sku: p.sku ?? "",
    unit: p.unit || "pcs",
    price: p.price,
    originalPrice: p.originalPrice ?? null,
    costPrice: p.costPrice ?? null,
    stock: p.stock ?? null,
    lowStockAt: p.lowStockAt ?? 5,
    stockStatus: stockStatus(p),
    published: p.published !== false,
    image: productImages(p)[0] ?? "",
    images: productImages(p),
    description: p.description ?? "",
    features: Array.isArray(p.features)
      ? p.features
      : String(p.features ?? "").split(",").map((f) => f.trim()).filter(Boolean),
    specifications: p.specifications ?? "",
    inStock: p.inStock !== "false",
    isProductNew: String(p.isProductNew ?? "").toLowerCase() === "true",
    slug: p.slug ?? "",
    updatedAt: p.updatedAt ?? null,
  };
}
export type AdminProduct = ReturnType<typeof toAdminProduct>;

/** Database fields from validated form input (stock handled separately). */
export function productFields(input: ProductInputData) {
  return {
    name: input.name,
    brand: input.brand,
    category: input.category,
    sku: input.sku || undefined,
    unit: input.unit,
    price: input.price,
    originalPrice: input.originalPrice,
    costPrice: input.costPrice,
    lowStockAt: input.lowStockAt,
    published: input.published,
    images: input.images,
    image: input.images[0] ?? "",
    description: input.description,
    features: input.features,
    specifications: input.specifications,
    inStock: String(input.inStock),
    isProductNew: String(input.isProductNew),
  };
}

/**
 * Change a product's stock by `change` inside a transaction and record why.
 * Refuses to go below zero, so a sale can never exceed what is on hand.
 */
export async function moveStock(
  session: ClientSession,
  args: {
    productId: string;
    change: number;
    reason: StockReason;
    note?: string;
    userId?: string;
    bill?: { id: string; number: string };
  }
) {
  const product = await Product.findById(args.productId).session(session);
  if (!product) throw new HttpError(404, "Product not found.");
  if (product.stock === null || product.stock === undefined) return null; // not tracked
  const next = product.stock + args.change;
  if (next < 0) {
    throw new HttpError(
      409,
      `Only ${product.stock} ${product.unit || "pcs"} of "${product.name}" in stock.`
    );
  }
  product.stock = next;
  await product.save({ session });
  await StockMovement.create(
    [
      {
        product: product._id,
        productName: product.name,
        change: args.change,
        balanceAfter: next,
        reason: args.reason,
        note: args.note ?? "",
        createdBy: args.userId,
        bill: args.bill?.id,
        billNumber: args.bill?.number,
      },
    ],
    { session }
  );
  return next;
}
