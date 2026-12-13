// Shared helpers for API route handlers: consistent JSON errors, safe body
// parsing with size limits and schema validation, and request metadata.
import { NextResponse } from "next/server";
import type { ZodType } from "zod";

export const isObjectId = (value: unknown): value is string =>
  typeof value === "string" && /^[a-f0-9]{24}$/i.test(value);

/** Error response. `error` is what the admin UI shows in its toasts. */
export function apiError(status: number, message: string, fields?: Record<string, string>) {
  return NextResponse.json({ error: message, message, ...(fields ? { fields } : {}) }, { status });
}

/** Log the real error on the server; never send internals to the client. */
export function serverError(error: unknown, where: string) {
  console.error(`[api] ${where}:`, error);
  return apiError(500, "Something went wrong. Please try again.");
}

export const notFound = (what = "Record") => apiError(404, `${what} not found.`);
export const invalidId = () => apiError(400, "Invalid id.");

type Parsed<T> = { ok: true; data: T } | { ok: false; response: NextResponse };

/**
 * Read a JSON body, reject anything over `maxBytes` before parsing, and
 * validate it. Unknown fields are dropped by the schema, so a request can
 * never set fields the route doesn't expect (no mass assignment).
 */
export async function readJson<T>(req: Request, schema: ZodType<T>, maxBytes = 100_000): Promise<Parsed<T>> {
  const declared = Number(req.headers.get("content-length") ?? 0);
  if (declared > maxBytes) return { ok: false, response: apiError(413, "Request is too large.") };
  const text = await req.text();
  if (text.length > maxBytes) return { ok: false, response: apiError(413, "Request is too large.") };

  let raw: unknown;
  try {
    raw = text ? JSON.parse(text) : {};
  } catch {
    return { ok: false, response: apiError(400, "Invalid request body.") };
  }

  const parsed = schema.safeParse(raw);
  if (!parsed.success) {
    const fields: Record<string, string> = {};
    for (const issue of parsed.error.issues) {
      const key = issue.path.join(".") || "_";
      fields[key] ??= issue.message;
    }
    const first = parsed.error.issues[0];
    const label = first?.path.length ? `${first.path.join(".")}: ` : "";
    return { ok: false, response: apiError(400, `${label}${first?.message ?? "Invalid input."}`, fields) };
  }
  return { ok: true, data: parsed.data };
}

/** Client IP as seen by Vercel's edge (which overwrites these headers). */
export function clientIp(req: Request): string {
  const h = req.headers;
  return (
    h.get("x-real-ip") ||
    h.get("x-vercel-forwarded-for")?.split(",")[0].trim() ||
    h.get("x-forwarded-for")?.split(",")[0].trim() ||
    "unknown"
  );
}

/** Escape user text before using it inside a MongoDB $regex. */
export function escapeRegex(text: string) {
  return text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}
