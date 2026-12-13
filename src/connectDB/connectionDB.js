import mongoose from "mongoose";

// One connection per server instance, reused across requests. Serverless
// functions are kept warm between calls, so reconnecting every time wastes
// time and connections. Errors are thrown to the caller instead of killing
// the process.
const cached = globalThis.__mongooseConnection ?? { conn: null, promise: null };
globalThis.__mongooseConnection = cached;

export default async function connectionDB() {
  if (cached.conn) return cached.conn;
  if (!cached.promise) {
    const uri = process.env.MONGO_URI;
    if (!uri) throw new Error("MONGO_URI is not set");
    cached.promise = mongoose.connect(uri, {
      // Optional: point a local or preview server at a separate database.
      dbName: process.env.MONGO_DB_NAME || undefined,
      maxPoolSize: 10,
      serverSelectionTimeoutMS: 10000,
    });
  }
  try {
    cached.conn = await cached.promise;
  } catch (error) {
    cached.promise = null;
    console.error("MongoDB connection failed:", error);
    throw error;
  }
  return cached.conn;
}
