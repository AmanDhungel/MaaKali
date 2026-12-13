import { NextResponse } from "next/server";
import { getAdmin } from "@/lib/auth";
import { apiError, serverError } from "@/lib/http";
import { hit, tooManyRequests } from "@/lib/rateLimit";
import { cloudinaryConfigured, deleteOrphanUploads } from "@/lib/cloudinary";

/** Remove uploaded images that no product or post uses (older than a day). */
export async function POST() {
  const admin = await getAdmin();
  if ("response" in admin) return admin.response;
  if (!cloudinaryConfigured()) return apiError(503, "Cloudinary isn't set up on the server.");
  const limit = await hit(`image-cleanup:${admin.userId}`, 5, 60 * 60).catch(() => null);
  if (limit && !limit.ok) return tooManyRequests(limit);
  try {
    return NextResponse.json(await deleteOrphanUploads());
  } catch (error) {
    return serverError(error, "image cleanup");
  }
}
