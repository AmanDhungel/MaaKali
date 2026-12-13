import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import connectionDB from "@/connectDB/connectionDB";
import Product from "@/models/Product";
import StockMovement from "@/models/StockMovement";
import { getAdmin } from "@/lib/auth";
import { apiError, escapeRegex, readJson } from "@/lib/http";
import { ProductInput } from "@/lib/validation";
import { errorResponse, withTransaction } from "@/lib/db";
import { productFields, toAdminProduct, type ProductDoc } from "@/lib/inventory";
import { slugForNewProduct } from "@/lib/content";

const ListQuery = z.object({
  search: z.string().trim().max(100).default(""),
  category: z.string().trim().max(60).default(""),
  stock: z.enum(["all", "in", "low", "out", "untracked"]).default("all"),
  website: z.enum(["all", "shown", "hidden"]).default("all"),
  page: z.coerce.number().int().min(1).max(10_000).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(25),
});

const STOCK_FILTERS: Record<string, object> = {
  all: {},
  untracked: { stock: null },
  out: { stock: { $ne: null, $lte: 0 } },
  low: { stock: { $ne: null, $gt: 0 }, $expr: { $lte: ["$stock", { $ifNull: ["$lowStockAt", 5] }] } },
  in: { stock: { $ne: null }, $expr: { $gt: ["$stock", { $ifNull: ["$lowStockAt", 5] }] } },
};

/** Admin inventory list with search, filters, paging and stock summary. */
export async function GET(req: Request) {
  const admin = await getAdmin();
  if ("response" in admin) return admin.response;

  const parsed = ListQuery.safeParse(Object.fromEntries(new URL(req.url).searchParams));
  if (!parsed.success) return apiError(400, "Invalid filters.");
  const { search, category, stock, website, page, limit } = parsed.data;

  const filter: Record<string, unknown> = { ...STOCK_FILTERS[stock] };
  if (search) {
    const re = new RegExp(escapeRegex(search), "i");
    filter.$or = [{ name: re }, { brand: re }, { sku: re }, { category: re }];
  }
  if (category) filter.category = category;
  if (website === "shown") filter.published = { $ne: false };
  if (website === "hidden") filter.published = false;

  try {
    await connectionDB();
    const [docs, total, categories, summary] = await Promise.all([
      Product.find(filter)
        .sort({ updatedAt: -1 })
        .skip((page - 1) * limit)
        .limit(limit)
        .lean<ProductDoc[]>(),
      Product.countDocuments(filter),
      Product.distinct("category"),
      Product.aggregate([
        {
          $group: {
            _id: null,
            products: { $sum: 1 },
            tracked: { $sum: { $cond: [{ $ne: [{ $ifNull: ["$stock", null] }, null] }, 1, 0] } },
            out: {
              $sum: {
                $cond: [{ $and: [{ $ne: [{ $ifNull: ["$stock", null] }, null] }, { $lte: ["$stock", 0] }] }, 1, 0],
              },
            },
            low: {
              $sum: {
                $cond: [
                  {
                    $and: [
                      { $gt: [{ $ifNull: ["$stock", 0] }, 0] },
                      { $lte: ["$stock", { $ifNull: ["$lowStockAt", 5] }] },
                    ],
                  },
                  1,
                  0,
                ],
              },
            },
            costValue: {
              $sum: { $multiply: [{ $max: [{ $ifNull: ["$stock", 0] }, 0] }, { $ifNull: ["$costPrice", 0] }] },
            },
            retailValue: {
              $sum: { $multiply: [{ $max: [{ $ifNull: ["$stock", 0] }, 0] }, { $ifNull: ["$price", 0] }] },
            },
          },
        },
      ]),
    ]);

    return NextResponse.json({
      items: docs.map(toAdminProduct),
      total,
      page,
      pages: Math.max(1, Math.ceil(total / limit)),
      categories: (categories as string[]).filter(Boolean).sort(),
      summary: summary[0] ?? { products: 0, tracked: 0, out: 0, low: 0, costValue: 0, retailValue: 0 },
    });
  } catch (error) {
    return errorResponse(error, "product list");
  }
}

export async function POST(req: Request) {
  const admin = await getAdmin();
  if ("response" in admin) return admin.response;
  const body = await readJson(req, ProductInput, 50_000);
  if (!body.ok) return body.response;
  const input = body.data;

  try {
    const slug = await slugForNewProduct({ name: input.name, brand: input.brand });
    const created = await withTransaction(async (session) => {
      const [product] = await Product.create(
        [
          {
            ...productFields(input),
            slug,
            stock: input.trackStock ? input.stock : null,
          },
        ],
        { session }
      );
      if (input.trackStock && input.stock > 0) {
        await StockMovement.create(
          [
            {
              product: product._id,
              productName: product.name,
              change: input.stock,
              balanceAfter: input.stock,
              reason: "initial",
              note: "Opening stock",
              createdBy: admin.userId,
            },
          ],
          { session }
        );
      }
      return product.toObject() as ProductDoc;
    });
    // Refresh the cached product list, homepage and sitemap right away.
    revalidatePath("/", "layout");
    return NextResponse.json(toAdminProduct(created), { status: 201 });
  } catch (error) {
    return errorResponse(error, "product create");
  }
}
