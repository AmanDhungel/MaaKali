import connectionDB from "@/connectDB/connectionDB";
import Contact from "@/models/Contact";
import { NextResponse } from "next/server";
import { z } from "zod";
import { requireAdmin } from "@/lib/auth";
import { invalidId, isObjectId, notFound, readJson, serverError } from "@/lib/http";

type Params = { params: Promise<{ contact: string }> };

const StatusSchema = z.object({
  checked: z.union([z.boolean(), z.enum(["true", "false"])]).transform((v) => String(v)),
});

export async function DELETE(_req: Request, { params }: Params) {
  const denied = await requireAdmin();
  if (denied) return denied;
  const { contact } = await params;
  if (!isObjectId(contact)) return invalidId();
  try {
    await connectionDB();
    const deleted = await Contact.findByIdAndDelete(contact).lean();
    if (!deleted) return notFound("Message");
    return NextResponse.json({ message: "Message deleted" });
  } catch (error) {
    return serverError(error, "contact delete");
  }
}

/** Mark a message as read or unread. */
export async function PATCH(req: Request, { params }: Params) {
  const denied = await requireAdmin();
  if (denied) return denied;
  const { contact } = await params;
  if (!isObjectId(contact)) return invalidId();
  const body = await readJson(req, StatusSchema, 1_000);
  if (!body.ok) return body.response;
  try {
    await connectionDB();
    const updated = await Contact.findByIdAndUpdate(
      contact,
      { checked: body.data.checked },
      { returnDocument: "after" }
    ).lean();
    if (!updated) return notFound("Message");
    return NextResponse.json({ message: "Status updated", data: updated });
  } catch (error) {
    return serverError(error, "contact status");
  }
}
