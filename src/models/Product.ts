import mongoose from "mongoose";

const productSchema = new mongoose.Schema(
  {
    id: { type: String, required: true },
    // Readable URL (/product/<slug>). Set on create; older products get one
    // derived from brand + name until they are next edited (see lib/content).
    slug: { type: String },
    image: { type: String, required: true },
    name: { type: String, required: true },
    category: { type: String, required: true },
    brand: { type: String, required: true },
    price: { type: Number, required: true },
    originalPrice: { type: Number, required: false },
    rating: { type: String, required: true },
    inStock: { type: String, required: true },
    isProductNew: { type: String, required: true },
    features: [{ type: String }],
    description: { type: String },
    specifications: {
      type: String,
    },
    relatedProducts: {
      type: String,
    },
  },
  // updatedAt feeds the sitemap's lastmod.
  { timestamps: true }
);

const Product =
  mongoose.models.Product || mongoose.model("Product", productSchema);

export default Product;
