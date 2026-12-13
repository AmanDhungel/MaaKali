import { NextRequest, NextResponse } from "next/server";
import { randomUUID } from "crypto";
import { z } from "zod";
import { generateEsewaSignature } from "@/lib/generateEsewaSignature";
import { apiError, readJson, serverError } from "@/lib/http";
import { limitByIp } from "@/lib/rateLimit";

const PaymentSchema = z.object({
  method: z.literal("esewa"),
  amount: z.coerce.number().positive("Amount must be more than zero").max(10_000_000),
  productName: z.string().trim().min(1).max(200),
  transactionId: z.string().trim().max(100).optional(),
});

export async function POST(req: NextRequest) {
  const limited = await limitByIp(req, "payment", 20, 10 * 60);
  if (limited) return limited;

  if (!process.env.NEXT_PUBLIC_ESEWA_MERCHANT_CODE || !process.env.NEXT_ESEWA_SECRET_KEY) {
    console.error("eSewa environment variables are missing");
    return apiError(500, "Online payment is not available right now.");
  }

  const body = await readJson(req, PaymentSchema, 2_000);
  if (!body.ok) return body.response;

  try {
    const origin = req.nextUrl.origin;
    // One canonical string, used both in the signature and in the form
    // eSewa receives; they must match exactly or eSewa rejects the payment.
    const amount = String(Math.round(body.data.amount * 100) / 100);
    const transactionUuid = `${Date.now()}-${randomUUID()}`;
    const productCode = process.env.NEXT_PUBLIC_ESEWA_MERCHANT_CODE;
    const signature = generateEsewaSignature(
      `total_amount=${amount},transaction_uuid=${transactionUuid},product_code=${productCode}`
    );

    return NextResponse.json({
      amount,
      esewaConfig: {
        amount,
        tax_amount: 0,
        total_amount: amount,
        transaction_uuid: transactionUuid,
        product_code: productCode,
        product_service_charge: 0,
        product_delivery_charge: 0,
        success_url: origin,
        failure_url: origin,
        signed_field_names: "total_amount,transaction_uuid,product_code",
        signature,
      },
    });
  } catch (error) {
    return serverError(error, "initiate payment");
  }
}
