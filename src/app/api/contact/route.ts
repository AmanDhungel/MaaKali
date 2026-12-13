import connectionDB from "@/connectDB/connectionDB";
import Contact from "@/models/Contact";
import { NextResponse } from "next/server";
import { z } from "zod";
import { requireAdmin } from "@/lib/auth";
import { readJson, serverError } from "@/lib/http";
import { limitByIp } from "@/lib/rateLimit";

const ContactSchema = z.object({
  name: z.string().trim().min(1, "Name is required").max(100),
  email: z.string().trim().toLowerCase().email("Enter a valid email").max(200),
  // The form sends "phone"; older clients sent "phonenumber".
  phone: z.string().trim().max(20).optional(),
  phonenumber: z.string().trim().max(20).optional(),
  message: z.string().trim().min(1, "Message is required").max(3000),
  // Honeypot: hidden from people, filled in by bots.
  website: z.string().max(200).optional(),
});

/** Admin inbox, newest first. */
export async function GET() {
  const denied = await requireAdmin();
  if (denied) return denied;
  try {
    await connectionDB();
    const messages = await Contact.find().sort({ createdAt: -1 }).limit(500).lean();
    return NextResponse.json(messages);
  } catch (error) {
    return serverError(error, "contact list");
  }
}

/** Public contact form. */
export async function POST(req: Request) {
  const limited = await limitByIp(req, "contact", 5, 10 * 60);
  if (limited) return limited;

  const body = await readJson(req, ContactSchema, 10_000);
  if (!body.ok) return body.response;
  const { name, email, phone, phonenumber, message, website } = body.data;

  // Pretend success to bots so they don't retry with a different payload.
  if (website) return NextResponse.json({ message: "Message received", status: 200 });

  const phoneValue = (phone || phonenumber || "").replace(/[^\d+\- ]/g, "");
  try {
    await connectionDB();
    await Contact.create({ name, email, phonenumber: phoneValue, message });
    return NextResponse.json({ message: "Message received", status: 200 });
  } catch (error) {
    return serverError(error, "contact create");
  }
}
