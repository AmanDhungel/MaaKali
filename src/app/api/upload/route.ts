import { NextResponse } from "next/server";
import sharp from "sharp";
import { getAdmin } from "@/lib/auth";
import { apiError, serverError } from "@/lib/http";
import { hit, tooManyRequests } from "@/lib/rateLimit";
import { UPLOAD_FOLDERS, cloudinaryConfigured, uploadImage, type UploadFolder } from "@/lib/cloudinary";

// Images run through sharp before they reach Cloudinary: decoded (so a
// non-image or malformed file is rejected), rotated upright, resized to at
// most 1600px, re-encoded as WebP and stripped of metadata such as GPS.
const MAX_BYTES = 8 * 1024 * 1024;
const MAX_SIDE = 1600;
const ALLOWED_TYPES = ["image/jpeg", "image/png", "image/webp", "image/gif", "image/avif", "image/heic", "image/heif"];

export const runtime = "nodejs";

export async function POST(req: Request) {
  const admin = await getAdmin();
  if ("response" in admin) return admin.response;
  if (!cloudinaryConfigured()) {
    return apiError(503, "Image uploads aren't set up on the server: add CLOUDINARY_API_KEY and CLOUDINARY_API_SECRET.");
  }

  const limit = await hit(`upload:${admin.userId}`, 120, 60 * 60).catch(() => null);
  if (limit && !limit.ok) return tooManyRequests(limit, "Upload limit reached. Please try again later.");

  const folderParam = new URL(req.url).searchParams.get("folder") ?? "products";
  if (!UPLOAD_FOLDERS.includes(folderParam as UploadFolder)) return apiError(400, "Unknown upload folder.");

  let file: File | null = null;
  try {
    const form = await req.formData();
    const value = form.get("file");
    file = value instanceof File ? value : null;
  } catch {
    return apiError(400, "Send the image as multipart/form-data in a field named \"file\".");
  }
  if (!file) return apiError(400, "No image received.");
  if (file.size > MAX_BYTES) return apiError(413, "Image is too large (max 8 MB).");
  if (file.type && !ALLOWED_TYPES.includes(file.type)) {
    return apiError(415, "Only JPG, PNG, WebP, GIF, AVIF or HEIC images can be uploaded.");
  }

  let webp: Buffer;
  try {
    webp = await sharp(Buffer.from(await file.arrayBuffer()), { limitInputPixels: 50_000_000 })
      .rotate()
      .resize({ width: MAX_SIDE, height: MAX_SIDE, fit: "inside", withoutEnlargement: true })
      .webp({ quality: 80, effort: 4 })
      .toBuffer();
  } catch {
    return apiError(415, "That file could not be read as an image.");
  }

  try {
    const uploaded = await uploadImage(webp, folderParam as UploadFolder);
    // "link" is the field the Froala editor reads for inline images.
    return NextResponse.json({ ...uploaded, link: uploaded.url, originalBytes: file.size });
  } catch (error) {
    return serverError(error, "image upload");
  }
}
