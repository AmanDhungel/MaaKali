// Rate limiting backed by MongoDB, so limits hold across all serverless
// instances (an in-memory counter would reset on every cold start).
// Expired windows are removed automatically by a TTL index.
import mongoose, { Schema } from "mongoose";
import { NextResponse } from "next/server";
import connectionDB from "@/connectDB/connectionDB";
import { clientIp } from "@/lib/http";

interface RateLimitDoc {
  _id: string;
  count: number;
  resetAt: Date;
}

const rateLimitSchema = new Schema<RateLimitDoc>(
  {
    _id: { type: String, required: true },
    count: { type: Number, required: true },
    resetAt: { type: Date, required: true },
  },
  { versionKey: false }
);
rateLimitSchema.index({ resetAt: 1 }, { expireAfterSeconds: 0 });

const RateLimit =
  (mongoose.models.RateLimit as mongoose.Model<RateLimitDoc>) ||
  mongoose.model<RateLimitDoc>("RateLimit", rateLimitSchema);

export interface RateLimitResult {
  ok: boolean;
  remaining: number;
  retryAfterSeconds: number;
}

/** Count one hit against `key`; allow at most `limit` per `windowSeconds`. */
export async function hit(key: string, limit: number, windowSeconds: number): Promise<RateLimitResult> {
  await connectionDB();
  const now = new Date();
  const active = await RateLimit.findOneAndUpdate(
    { _id: key, resetAt: { $gt: now } },
    { $inc: { count: 1 } },
    { returnDocument: "after" }
  ).lean();

  const doc =
    active ??
    (await RateLimit.findOneAndUpdate(
      { _id: key },
      { $set: { count: 1, resetAt: new Date(now.getTime() + windowSeconds * 1000) } },
      { upsert: true, returnDocument: "after" }
    ).lean());

  const retryAfterSeconds = Math.max(1, Math.ceil((doc!.resetAt.getTime() - now.getTime()) / 1000));
  return { ok: doc!.count <= limit, remaining: Math.max(0, limit - doc!.count), retryAfterSeconds };
}

/** Clear a key, e.g. after a successful login. */
export async function reset(key: string) {
  await connectionDB();
  await RateLimit.deleteOne({ _id: key });
}

export function tooManyRequests(result: RateLimitResult, message = "Too many requests. Please try again later.") {
  return NextResponse.json(
    { error: message, message },
    { status: 429, headers: { "Retry-After": String(result.retryAfterSeconds) } }
  );
}

/**
 * Limit a route by client IP. Returns a 429 response when the limit is hit,
 * or null when the request may continue. If the limiter itself fails, the
 * request is allowed rather than locking everyone out.
 */
export async function limitByIp(
  req: Request,
  name: string,
  limit: number,
  windowSeconds: number
): Promise<NextResponse | null> {
  try {
    const result = await hit(`${name}:${clientIp(req)}`, limit, windowSeconds);
    return result.ok ? null : tooManyRequests(result);
  } catch (error) {
    console.error(`[rate-limit] ${name}:`, error);
    return null;
  }
}
