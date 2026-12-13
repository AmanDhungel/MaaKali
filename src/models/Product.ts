import mongoose from "mongoose";

const productSchema = new mongoose.Schema(
  {
    // Legacy field from the first version of the admin; kept for old records.
    id: { type: String },
    // Readable URL (/product/<slug>). Set on create; older products get one
    // derived from brand + name until they are next edited (see lib/content).
    slug: { type: String },
    name: { type: String, required: true, trim: true },
    brand: { type: String, default: "", trim: true },
    category: { type: String, required: true, trim: true },
    // Stock-keeping unit / item code, optional but unique when set.
    sku: { type: String, trim: true },
    unit: { type: String, default: "pcs", trim: true },

    price: { type: Number, required: true, min: 0 },
    originalPrice: { type: Number, min: 0 },
    // Private: never sent to the public site.
    costPrice: { type: Number, min: 0 },

    // Quantity on hand. null means stock is not tracked for this product.
    stock: { type: Number, default: null },
    lowStockAt: { type: Number, default: 5, min: 0 },

    // Shown on the public website? Stock-only items stay private.
    published: { type: Boolean, default: true },
    // Up to 3 photos; the first is the main one. "image" mirrors images[0]
    // so older code and records keep working.
    images: { type: [String], default: [] },
    image: { type: String, default: "" },
    description: { type: String, default: "" },
    features: [{ type: String }],
    specifications: { type: String, default: "" },
    relatedProducts: { type: String },
    // Legacy availability flag, used when stock is not tracked.
    inStock: { type: String, default: "true" },
    isProductNew: { type: String, default: "false" },
    rating: { type: String },
  },
  // updatedAt feeds the sitemap's lastmod.
  { timestamps: true }
);

// The live collection still has a unique index on the legacy "id" field
// from the first admin. A product without one counts as id: null, and only
// one such product can exist, so every new product gets its own _id here
// (older products already store their _id in this field).
productSchema.pre("validate", function () {
  if (!this.get("id")) this.set("id", this._id.toString());
});

productSchema.index({ sku: 1 }, { unique: true, sparse: true });
productSchema.index({ name: 1 });
productSchema.index({ category: 1 });

const Product =
  mongoose.models.Product || mongoose.model("Product", productSchema);

export default Product;
