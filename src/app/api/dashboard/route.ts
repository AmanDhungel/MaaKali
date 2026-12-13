import { NextResponse } from "next/server";
import connectionDB from "@/connectDB/connectionDB";
import Bill from "@/models/Bill";
import Product from "@/models/Product";
import Contact from "@/models/Contact";
import { requireAdmin } from "@/lib/auth";
import { errorResponse } from "@/lib/db";
import { nepalDayStart, nepalMonthStart } from "@/lib/billing";
import { toAdminProduct, type ProductDoc } from "@/lib/inventory";

const sumBills = (match: object) => [
  { $match: { status: "issued", ...match } },
  { $group: { _id: null, total: { $sum: { $ifNull: ["$netTotal", "$total"] } }, count: { $sum: 1 } } },
];

/** Numbers for the admin home screen. Days and months use Nepal time. */
export async function GET() {
  const denied = await requireAdmin();
  if (denied) return denied;
  const today = nepalDayStart();
  const month = nepalMonthStart();

  try {
    await connectionDB();
    const [todaySales, monthSales, dues, collectedToday, lowStock, recentBills, unreadMessages] = await Promise.all([
      Bill.aggregate(sumBills({ billDate: { $gte: today } })),
      Bill.aggregate(sumBills({ billDate: { $gte: month } })),
      Bill.aggregate([
        { $match: { status: "issued", dueAmount: { $gt: 0 } } },
        { $group: { _id: null, total: { $sum: "$dueAmount" }, bills: { $sum: 1 }, customers: { $addToSet: "$customer" } } },
      ]),
      Bill.aggregate([
        { $match: { status: "issued", "payments.date": { $gte: today } } },
        { $unwind: "$payments" },
        { $match: { "payments.date": { $gte: today } } },
        { $group: { _id: null, total: { $sum: "$payments.amount" } } },
      ]),
      Product.find({
        stock: { $ne: null },
        $expr: { $lte: ["$stock", { $ifNull: ["$lowStockAt", 5] }] },
      })
        .sort({ stock: 1 })
        .limit(8)
        .lean<ProductDoc[]>(),
      Bill.find().select("billNumber billDate customerSnapshot.name total dueAmount paymentStatus status").sort({ createdAt: -1 }).limit(8).lean(),
      Contact.countDocuments({ checked: { $ne: "true" } }),
    ]);

    return NextResponse.json({
      today: { sales: todaySales[0]?.total ?? 0, bills: todaySales[0]?.count ?? 0, collected: collectedToday[0]?.total ?? 0 },
      month: { sales: monthSales[0]?.total ?? 0, bills: monthSales[0]?.count ?? 0 },
      dues: {
        total: dues[0]?.total ?? 0,
        bills: dues[0]?.bills ?? 0,
        customers: (dues[0]?.customers ?? []).filter(Boolean).length,
      },
      lowStock: lowStock.map(toAdminProduct),
      recentBills,
      unreadMessages,
    });
  } catch (error) {
    return errorResponse(error, "dashboard");
  }
}
