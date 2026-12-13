import mongoose from "mongoose";

export const STOCK_REASONS = [
  "initial",
  "restock",
  "adjustment",
  "damaged",
  "sale",
  "sale-cancelled",
  "return",
] as const;
export type StockReason = (typeof STOCK_REASONS)[number];

// Every change to a product's stock, so quantities can always be explained.
const stockMovementSchema = new mongoose.Schema(
  {
    product: { type: mongoose.Schema.Types.ObjectId, ref: "Product", required: true, index: true },
    // Snapshot, so history stays readable after a product is renamed or deleted.
    productName: { type: String, required: true },
    change: { type: Number, required: true },
    balanceAfter: { type: Number, required: true },
    reason: { type: String, enum: STOCK_REASONS, required: true },
    bill: { type: mongoose.Schema.Types.ObjectId, ref: "Bill" },
    billNumber: { type: String },
    note: { type: String, default: "" },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
  },
  { timestamps: true }
);

stockMovementSchema.index({ createdAt: -1 });

const StockMovement =
  mongoose.models.StockMovement || mongoose.model("StockMovement", stockMovementSchema);

export default StockMovement;
