import mongoose from "mongoose";
import Bill from "@/models/Bill";

/** Bill count, total billed and amount due for each customer id. */
export async function customerStats(ids: mongoose.Types.ObjectId[]) {
  if (!ids.length) return new Map<string, { bills: number; billed: number; due: number; lastBill?: Date }>();
  const rows = await Bill.aggregate([
    { $match: { customer: { $in: ids }, status: "issued" } },
    {
      $group: {
        _id: "$customer",
        bills: { $sum: 1 },
        billed: { $sum: { $ifNull: ["$netTotal", "$total"] } },
        due: { $sum: "$dueAmount" },
        lastBill: { $max: "$billDate" },
      },
    },
  ]);
  return new Map(rows.map((r) => [String(r._id), { bills: r.bills, billed: r.billed, due: r.due, lastBill: r.lastBill }]));
}
