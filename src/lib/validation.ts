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

export const MAX_PRODUCT_PHOTOS = 3;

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
    // Up to 3 photos, main photo first.
    images: z
      .array(imageUrl.refine((u) => u !== "", "Upload the photo again"))
      .max(MAX_PRODUCT_PHOTOS, `Up to ${MAX_PRODUCT_PHOTOS} photos`)
      .default([]),
    description: z.string().trim().max(5000).default(""),
    features: z.array(z.string().trim().min(1).max(120)).max(20).default([]),
    specifications: z.string().trim().max(2000).default(""),
  })
  .superRefine((p, ctx) => {
    // A product page on the website needs a photo and real content;
    // stock-only items can stay bare.
    if (p.published && p.images.length === 0) {
      ctx.addIssue({ code: "custom", path: ["images"], message: "Add a photo before showing it on the website" });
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

/* ------------------------------------------------------ customers & bills */

const objectId = z.string().regex(/^[a-f0-9]{24}$/i, "Invalid id");
export const PAYMENT_METHOD_VALUES = ["cash", "bank", "esewa", "khalti", "fonepay", "cheque", "other"] as const;

export const CustomerInput = z.object({
  name: z.string().trim().min(2, "Name is too short").max(120),
  phone: z
    .string()
    .trim()
    .max(20)
    .regex(/^[\d+\-\s()]*$/, "Use digits only")
    .default(""),
  email: z.union([z.literal(""), z.string().trim().toLowerCase().email("Enter a valid email").max(200)]).default(""),
  address: z.string().trim().max(200).default(""),
  pan: z.string().trim().max(20).default(""),
  notes: z.string().trim().max(500).default(""),
});
export type CustomerInputValues = z.input<typeof CustomerInput>;

export const BillItemInput = z.object({
  product: objectId.nullish(),
  name: z.string().trim().min(1, "Item name is required").max(150),
  unit: z.string().trim().min(1).max(20).default("pcs"),
  quantity: z.coerce.number().positive("Quantity must be more than zero").max(1_000_000),
  rate: z.coerce.number().min(0, "Rate cannot be negative").max(10_000_000),
  discountPercent: z.coerce
    .number()
    .min(0, "Discount cannot be negative")
    .max(100, "Discount cannot be more than 100%")
    .default(0),
});

export const BillInput = z.object({
  customerId: objectId.nullish(),
  customer: z.object({
    name: z.string().trim().min(1, "Customer name is required").max(120),
    phone: z.string().trim().max(20).default(""),
    address: z.string().trim().max(200).default(""),
    pan: z.string().trim().max(20).default(""),
  }),
  // For a new customer: also save them to the customer list.
  saveCustomer: z.boolean().default(false),
  billDate: z.coerce.date().optional(),
  items: z.array(BillItemInput).min(1, "Add at least one item").max(200),
  discount: z.coerce.number().min(0).max(10_000_000).default(0),
  vatRate: z.coerce.number().refine((v) => v === 0 || v === 13, "VAT is 0% or 13%").default(0),
  payment: z
    .object({
      amount: z.coerce.number().min(0).max(100_000_000).default(0),
      method: z.enum(PAYMENT_METHOD_VALUES).default("cash"),
    })
    .default({ amount: 0, method: "cash" }),
  notes: z.string().trim().max(500).default(""),
});
export type BillInputValues = z.input<typeof BillInput>;

export const PaymentInput = z.object({
  amount: z.coerce.number().positive("Enter an amount").max(100_000_000),
  method: z.enum(PAYMENT_METHOD_VALUES).default("cash"),
  date: z.coerce.date().optional(),
  note: z.string().trim().max(200).default(""),
});

/** Payment from a customer: against one bill, or spread over their oldest unpaid bills. */
export const CustomerPaymentInput = z.object({
  amount: z.coerce.number().positive("Enter an amount").max(100_000_000),
  method: z.enum(PAYMENT_METHOD_VALUES).default("cash"),
  billId: objectId.nullish(),
  date: z.coerce.date().optional(),
  note: z.string().trim().max(200).default(""),
});

/** Items brought back against a bill. */
export const ReturnInput = z.object({
  items: z
    .array(
      z.object({
        index: z.coerce.number().int().min(0).max(199),
        quantity: z.coerce.number().positive("Quantity must be more than zero").max(1_000_000),
      })
    )
    .min(1, "Choose at least one item to return")
    .max(200),
  refundMethod: z.enum(PAYMENT_METHOD_VALUES).default("cash"),
  date: z.coerce.date().optional(),
  note: z.string().trim().max(300).default(""),
});

export const CancelInput = z.object({
  reason: z.string().trim().min(3, "Give a short reason").max(300),
});
