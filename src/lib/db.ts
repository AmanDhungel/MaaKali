import mongoose, { type ClientSession } from "mongoose";
import connectionDB from "@/connectDB/connectionDB";
import { apiError, serverError } from "@/lib/http";

/** An error with an HTTP status, thrown inside a transaction to abort it. */
export class HttpError extends Error {
  constructor(public status: number, message: string) {
    super(message);
  }
}

/**
 * Run `fn` in a MongoDB transaction: either every write inside it is saved,
 * or none is (e.g. a bill and the stock it uses). Retries on transient
 * write conflicts.
 */
export async function withTransaction<T>(fn: (session: ClientSession) => Promise<T>): Promise<T> {
  await connectionDB();
  const session = await mongoose.startSession();
  try {
    let result: T | undefined;
    await session.withTransaction(async () => {
      result = await fn(session);
    });
    return result as T;
  } finally {
    await session.endSession();
  }
}

/** Turn an error into a response: HttpError and duplicate keys are expected. */
export function errorResponse(error: unknown, where: string) {
  if (error instanceof HttpError) return apiError(error.status, error.message);
  if (typeof error === "object" && error && (error as { code?: number }).code === 11000) {
    const field = Object.keys((error as { keyPattern?: object }).keyPattern ?? {})[0] ?? "value";
    return apiError(409, `That ${field === "sku" ? "SKU" : field} is already used.`);
  }
  return serverError(error, where);
}
