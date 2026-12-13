import { NextResponse } from "next/server";
import connectionDB from "@/connectDB/connectionDB";
import Bill from "@/models/Bill";
import { requireAdmin } from "@/lib/auth";
import { invalidId, isObjectId, notFound } from "@/lib/http";
import { errorResponse } from "@/lib/db";

export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const denied = await requireAdmin();
  if (denied) return denied;
  const { id } = await params;
  if (!isObjectId(id)) return invalidId();
  try {
    await connectionDB();
    const bill = await Bill.findById(id).lean();
    if (!bill) return notFound("Bill");
    return NextResponse.json(bill);
  } catch (error) {
    return errorResponse(error, "bill get");
  }
}
