import mongoose from "mongoose";

export const PAYMENT_METHODS = ["cash", "bank", "esewa", "khalti", "fonepay", "cheque", "other"] as const;
export type PaymentMethod = (typeof PAYMENT_METHODS)[number];

const itemSchema = new mongoose.Schema(
  {
    // Set when the line was picked from stock; empty for custom items.
    product: { type: mongoose.Schema.Types.ObjectId, ref: "Product" },
    name: { type: String, required: true },
    unit: { type: String, default: "pcs" },
    quantity: { type: Number, required: true, min: 0 },
    rate: { type: Number, required: true, min: 0 },
    // Line discount as a percentage, and its rupee value. Bills issued
    // before percentages existed only have the rupee value.
    discountPercent: { type: Number, default: 0, min: 0, max: 100 },
    discount: { type: Number, default: 0, min: 0 },
    amount: { type: Number, required: true, min: 0 },
  },
  { _id: false }
);

const paymentSchema = new mongoose.Schema(
  {
    amount: { type: Number, required: true, min: 0 },
    method: { type: String, enum: PAYMENT_METHODS, default: "cash" },
    date: { type: Date, default: Date.now },
    note: { type: String, default: "" },
    receivedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
  },
  { _id: true }
);

// A bill is never edited after it is issued: it can receive payments or be
// cancelled (which puts sold stock back). All amounts are computed on the
// server from the items.
const billSchema = new mongoose.Schema(
  {
    billNumber: { type: String, required: true, unique: true },
    billDate: { type: Date, default: Date.now },
    customer: { type: mongoose.Schema.Types.ObjectId, ref: "Customer" },
    // Copy of the customer at billing time, so old bills don't change.
    customerSnapshot: {
      name: { type: String, required: true },
      phone: { type: String, default: "" },
      address: { type: String, default: "" },
      pan: { type: String, default: "" },
    },
    items: { type: [itemSchema], required: true },
    subtotal: { type: Number, required: true },
    discount: { type: Number, default: 0 },
    taxableAmount: { type: Number, required: true },
    vatRate: { type: Number, default: 0 },
    vatAmount: { type: Number, default: 0 },
    total: { type: Number, required: true },
    payments: { type: [paymentSchema], default: [] },
    paidAmount: { type: Number, default: 0 },
    dueAmount: { type: Number, default: 0 },
    paymentStatus: { type: String, enum: ["paid", "partial", "unpaid"], default: "unpaid" },
    status: { type: String, enum: ["issued", "cancelled"], default: "issued" },
    cancelReason: { type: String },
    cancelledAt: { type: Date },
    cancelledBy: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
    notes: { type: String, default: "" },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
  },
  { timestamps: true }
);

billSchema.index({ billDate: -1 });
billSchema.index({ customer: 1, billDate: -1 });
billSchema.index({ status: 1, paymentStatus: 1 });

const Bill = mongoose.models.Bill || mongoose.model("Bill", billSchema);

export default Bill;
