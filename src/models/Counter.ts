import mongoose from "mongoose";

// Atomic sequences, e.g. { _id: "bill-2026", seq: 41 }.
const counterSchema = new mongoose.Schema(
  { _id: { type: String, required: true }, seq: { type: Number, default: 0 } },
  { versionKey: false }
);

const Counter = mongoose.models.Counter || mongoose.model("Counter", counterSchema);

export default Counter;
