import { createHmac } from "crypto";

/** eSewa ePay v2 signature: base64 HMAC-SHA256 of the signed fields. */
export function generateEsewaSignature(message: string): string {
  const secretKey = process.env.NEXT_ESEWA_SECRET_KEY;
  if (!secretKey) throw new Error("NEXT_ESEWA_SECRET_KEY is not set");
  return createHmac("sha256", secretKey).update(message).digest("base64");
}
