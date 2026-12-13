import { NextResponse } from "next/server";
import mongoose from "mongoose";
import { z } from "zod";
import connectionDB from "@/connectDB/connectionDB";
import Customer from "@/models/Customer";
import Bill from "@/models/Bill";
import { customerStats } from "@/lib/customers";
import { requireAdmin } from "@/lib/auth";
import { apiError, escapeRegex, readJson } from "@/lib/http";
import { CustomerInput } from "@/lib/validation";
import { errorResponse } from "@/lib/db";

const ListQuery = z.object({
  search: z.string().trim().max(100).default(""),
  withDue: z.enum(["0", "1"]).default("0"),
  page: z.coerce.number().int().min(1).max(10_000).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(25),
});

export async function GET(req: Request) {
  const denied = await requireAdmin();
  if (denied) return denied;
  const parsed = ListQuery.safeParse(Object.fromEntries(new URL(req.url).searchParams));
  if (!parsed.success) return apiError(400, "Invalid filters.");
  const { search, withDue, page, limit } = parsed.data;

  const filter: Record<string, unknown> = {};
  if (search) {
    const re = new RegExp(escapeRegex(search), "i");
    filter.$or = [{ name: re }, { phone: re }, { email: re }, { address: re }, { pan: re }];
  }

  try {
    await connectionDB();
    if (withDue === "1") {
      const owing = await Bill.distinct("customer", { status: "issued", dueAmount: { $gt: 0 } });
      filter._id = { $in: owing };
    }
    const [docs, total] = await Promise.all([
      Customer.find(filter)
        .sort({ updatedAt: -1 })
        .skip((page - 1) * limit)
        .limit(limit)
        .lean<{ _id: mongoose.Types.ObjectId }[]>(),
      Customer.countDocuments(filter),
    ]);
    const stats = await customerStats(docs.map((d) => d._id));
    return NextResponse.json({
      items: docs.map((d) => ({ ...d, stats: stats.get(String(d._id)) ?? { bills: 0, billed: 0, due: 0 } })),
      total,
      page,
      pages: Math.max(1, Math.ceil(total / limit)),
    });
  } catch (error) {
    return errorResponse(error, "customer list");
  }
}

export async function POST(req: Request) {
  const denied = await requireAdmin();
  if (denied) return denied;
  const body = await readJson(req, CustomerInput, 5_000);
  if (!body.ok) return body.response;
  try {
    await connectionDB();
    const customer = await Customer.create(body.data);
    return NextResponse.json(customer, { status: 201 });
  } catch (error) {
    return errorResponse(error, "customer create");
  }
}
