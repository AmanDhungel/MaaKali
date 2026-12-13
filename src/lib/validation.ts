// Request schemas for the API. Unknown fields are dropped, strings are
// trimmed and length-limited, numbers are range-checked.
import { z } from "zod";

/** Image URL from Cloudinary (uploaded through /api/upload), or empty. */
export const imageUrl = z
  .string()
  .trim()
  .max(500)
  .refine(
    (u) => u === "" || /^https?:\/\/res\.cloudinary\.com\/[\w-]+\/image\/upload\//.test(u),
    "Upload the image with the image uploader."
  );

export const BlogInput = z.object({
  title: z.string().trim().min(3, "Title is too short").max(200),
  excerpt: z.string().trim().min(10, "Write a summary of at least 10 characters").max(400),
  description: z.string().min(1, "Content is required").max(300_000, "Content is too long"),
  author: z.string().trim().max(100).optional().default("Maa Kali Hardware"),
  tags: z.array(z.string().trim().min(1).max(50)).max(20).optional().default([]),
  image: imageUrl.refine((u) => u !== "", "A featured image is required"),
  relatedPosts: z.array(z.string().trim().max(100)).max(20).optional().default([]),
});
export type BlogInputType = z.infer<typeof BlogInput>;

/* --------------------------------------------------------------- products */

const money = (max = 10_000_000) =>
  z.coerce.number({ message: "Enter a number" }).min(0, "Cannot be negative").max(max);
const optionalMoney = z.preprocess(
  (v) => (v === "" || v === null || v === undefined ? undefined : v),
  money().optional()
);
const quantity = z.coerce.number({ message: "Enter a number" }).min(0, "Cannot be negative").max(1_000_000);

export const PRODUCT_UNITS = ["pcs", "set", "pair", "box", "bag", "kg", "litre", "m", "ft", "sq ft", "roll", "packet"] as const;

/** Shared by the admin form and the API, so both enforce the same rules. */
export const ProductInput = z
  .object({
    name: z.string().trim().min(2, "Name is too short").max(150),
    brand: z.string().trim().max(80).default(""),
    category: z.string().trim().min(1, "Choose a category").max(60),
    sku: z.string().trim().max(50).default(""),
    unit: z.string().trim().min(1).max(20).default("pcs"),
    price: money(),
    originalPrice: optionalMoney,
    costPrice: optionalMoney,
    trackStock: z.boolean().default(true),
    // Opening stock (new products, or when tracking is first turned on).
    stock: quantity.default(0),
    lowStockAt: quantity.default(5),
    inStock: z.boolean().default(true),
    published: z.boolean().default(false),
    isProductNew: z.boolean().default(false),
    image: imageUrl.default(""),
    description: z.string().trim().max(5000).default(""),
    features: z.array(z.string().trim().min(1).max(120)).max(20).default([]),
    specifications: z.string().trim().max(2000).default(""),
  })
  .superRefine((p, ctx) => {
    // A product page on the website needs a photo and real content;
    // stock-only items can stay bare.
    if (p.published && !p.image) {
      ctx.addIssue({ code: "custom", path: ["image"], message: "Add a photo before showing it on the website" });
    }
    if (p.published && p.description.length < 60) {
      ctx.addIssue({
        code: "custom",
        path: ["description"],
        message: "Write at least a few sentences (60+ characters) before showing it on the website",
      });
    }
  });
export type ProductInputValues = z.input<typeof ProductInput>;
export type ProductInputData = z.output<typeof ProductInput>;

export const StockAdjustInput = z.object({
  mode: z.enum(["add", "remove", "set"]),
  quantity: quantity,
  reason: z.enum(["restock", "adjustment", "damaged"]).default("adjustment"),
  note: z.string().trim().max(200).default(""),
});
export type StockAdjustData = z.output<typeof StockAdjustInput>;
