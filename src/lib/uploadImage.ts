// Browser-side helpers for admin image uploads.

export interface UploadResult {
  url: string;
  publicId: string;
  bytes: number;
  originalBytes: number;
}

/**
 * Shrink an image in the browser before uploading (max 2000px, WebP or
 * JPEG). Phone photos of several MB become a few hundred KB, which keeps
 * uploads fast and under the hosting request limit. The server compresses
 * again to the final size.
 */
export async function compressImage(file: File, maxSide = 2000, quality = 0.85): Promise<Blob> {
  if (!file.type.startsWith("image/")) throw new Error("Please choose an image file.");
  if (file.type === "image/gif") return file;

  let bitmap: ImageBitmap;
  try {
    bitmap = await createImageBitmap(file, { imageOrientation: "from-image" });
  } catch {
    return file; // Format the browser can't decode (e.g. HEIC): let the server handle it.
  }

  const scale = Math.min(1, maxSide / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  canvas.getContext("2d")!.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close();

  const toBlob = (type: string) =>
    new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, type, quality));
  let blob = await toBlob("image/webp");
  if (!blob || blob.type !== "image/webp") blob = await toBlob("image/jpeg");
  if (!blob) return file;
  return blob.size < file.size ? blob : file;
}

/** Compress, then upload through our signed /api/upload route. */
export async function uploadImageFile(file: File, folder: "products" | "blog"): Promise<UploadResult> {
  const blob = await compressImage(file);
  const form = new FormData();
  form.append("file", blob, file.name.replace(/\.[^.]+$/, "") + (blob.type === "image/webp" ? ".webp" : ".jpg"));
  const res = await fetch(`/api/upload?folder=${folder}`, { method: "POST", body: form });
  const json = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(json.error || "Upload failed. Please try again.");
  return { url: json.url, publicId: json.publicId, bytes: json.bytes, originalBytes: file.size };
}

export function formatBytes(bytes: number) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`;
  return `${(bytes / 1024 / 1024).toFixed(1)} MB`;
}
