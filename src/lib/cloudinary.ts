// Server-side Cloudinary access: signed uploads and deletions through the
// REST API. The API secret never leaves the server, and the old unsigned
// upload preset is no longer used.
import { createHash } from "crypto";
import connectionDB from "@/connectDB/connectionDB";
import Product from "@/models/Product";
import Blog from "@/models/Blog";
import { escapeRegex } from "@/lib/http";

// The account all existing images live in. NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME
// is not used: it is inlined at build time and was set to a wrong value.
// Override with the server-only CLOUDINARY_CLOUD_NAME if the account changes.
export const CLOUDINARY_CLOUD = process.env.CLOUDINARY_CLOUD_NAME || "dqudpdx0s";
const CLOUD = CLOUDINARY_CLOUD;
const API_KEY = process.env.CLOUDINARY_API_KEY || process.env.NEXT_PUBLIC_CLOUDINARY_API_KEY || "";
const SECRET = process.env.CLOUDINARY_API_SECRET ?? "";

export const cloudinaryConfigured = () => Boolean(CLOUD && API_KEY && SECRET);

export const UPLOAD_FOLDERS = ["products", "blog"] as const;
export type UploadFolder = (typeof UPLOAD_FOLDERS)[number];

function assertConfigured() {
  if (!cloudinaryConfigured()) {
    throw new Error("Cloudinary is not configured: set CLOUDINARY_API_KEY (or NEXT_PUBLIC_CLOUDINARY_API_KEY) and CLOUDINARY_API_SECRET");
  }
}

/** Cloudinary request signature: sorted params, then the secret, SHA-1. */
function sign(params: Record<string, string | number>) {
  const payload = Object.keys(params)
    .sort()
    .map((key) => `${key}=${params[key]}`)
    .join("&");
  return createHash("sha1").update(payload + SECRET).digest("hex");
}

export interface UploadedImage {
  url: string;
  publicId: string;
  width: number;
  height: number;
  bytes: number;
}

export async function uploadImage(webp: Buffer, folder: UploadFolder): Promise<UploadedImage> {
  assertConfigured();
  const timestamp = Math.floor(Date.now() / 1000);
  const params = { folder: `maakali/${folder}`, timestamp };

  const form = new FormData();
  form.append("file", new Blob([new Uint8Array(webp)], { type: "image/webp" }), "image.webp");
  form.append("api_key", API_KEY);
  form.append("timestamp", String(timestamp));
  form.append("folder", params.folder);
  form.append("signature", sign(params));

  const res = await fetch(`https://api.cloudinary.com/v1_1/${CLOUD}/image/upload`, {
    method: "POST",
    body: form,
  });
  const json = await res.json();
  if (!res.ok) throw new Error(`Cloudinary upload failed: ${json?.error?.message ?? res.status}`);
  return {
    url: json.secure_url,
    publicId: json.public_id,
    width: json.width,
    height: json.height,
    bytes: json.bytes,
  };
}

/** Delete one image by public id. "not found" counts as success. */
export async function destroyImage(publicId: string): Promise<boolean> {
  assertConfigured();
  const timestamp = Math.floor(Date.now() / 1000);
  const params = { invalidate: "true", public_id: publicId, timestamp };
  const body = new URLSearchParams({
    public_id: publicId,
    invalidate: "true",
    timestamp: String(timestamp),
    api_key: API_KEY,
    signature: sign(params),
  });
  const res = await fetch(`https://api.cloudinary.com/v1_1/${CLOUD}/image/destroy`, {
    method: "POST",
    body,
  });
  const json = await res.json().catch(() => ({}));
  return res.ok && (json.result === "ok" || json.result === "not found");
}

/**
 * Public id of an image in our own Cloudinary account, or null for any
 * other URL. Handles optional transformations and version segments, e.g.
 * https://res.cloudinary.com/<cloud>/image/upload/c_fill,w_200/v1747914519/maakali/products/abc.webp
 */
export function publicIdFromUrl(url: string | null | undefined): string | null {
  if (!url || !CLOUD) return null;
  const match = url.match(
    new RegExp(`^https?://res\\.cloudinary\\.com/${escapeRegex(CLOUD)}/image/upload/(.+)$`)
  );
  if (!match) return null;
  const parts = match[1].split("?")[0].split("/");
  const versionIndex = parts.findIndex((p) => /^v\d+$/.test(p));
  const idParts = versionIndex >= 0 ? parts.slice(versionIndex + 1) : parts.filter((p) => !p.includes(","));
  if (!idParts.length) return null;
  idParts[idParts.length - 1] = idParts[idParts.length - 1].replace(/\.[a-z0-9]+$/i, "");
  return decodeURIComponent(idParts.join("/"));
}

/** Every image URL from our Cloudinary account used inside some HTML. */
export function cloudinaryUrlsIn(html: string | null | undefined): string[] {
  if (!html || !CLOUD) return [];
  const pattern = new RegExp(
    `https?://res\\.cloudinary\\.com/${escapeRegex(CLOUD)}/image/upload/[^"'\\s)<>]+`,
    "g"
  );
  return Array.from(new Set(html.match(pattern) ?? []));
}

/** URL forms of the same image (http/https) for "still in use" lookups. */
function urlVariants(url: string) {
  const path = url.replace(/^https?:\/\//, "");
  return [`https://${path}`, `http://${path}`];
}

/**
 * Delete images from Cloudinary, skipping any that a product or blog post
 * (other than the one being changed) still uses. Failures are logged, not
 * thrown: removing a record must not fail because Cloudinary is down.
 */
export async function deleteImagesIfUnused(
  urls: (string | null | undefined)[],
  exclude: { productId?: string; blogId?: string } = {}
) {
  const unique = Array.from(new Set(urls.filter((u): u is string => Boolean(u))));
  if (!unique.length) return;
  await connectionDB();

  for (const url of unique) {
    const publicId = publicIdFromUrl(url);
    if (!publicId) continue;
    try {
      const variants = urlVariants(url);
      const pathPattern = new RegExp(escapeRegex(url.replace(/^https?:\/\//, "")));
      const [productUse, blogUse] = await Promise.all([
        Product.exists({
          $or: [{ image: { $in: variants } }, { images: { $in: variants } }],
          ...(exclude.productId ? { _id: { $ne: exclude.productId } } : {}),
        }),
        Blog.exists({
          $or: [{ image: { $in: variants } }, { description: pathPattern }],
          ...(exclude.blogId ? { _id: { $ne: exclude.blogId } } : {}),
        }),
      ]);
      if (productUse || blogUse) continue;
      const removed = await destroyImage(publicId);
      if (!removed) console.error(`[cloudinary] could not delete ${publicId}`);
    } catch (error) {
      console.error(`[cloudinary] delete failed for ${url}:`, error);
    }
  }
}

/**
 * Delete images uploaded through the admin (folder maakali/) that are more
 * than a day old and used by no product or blog post, e.g. a photo uploaded
 * into a form that was then abandoned. Returns how many were removed.
 */
export async function deleteOrphanUploads(): Promise<{ checked: number; deleted: number }> {
  assertConfigured();
  const auth = `Basic ${Buffer.from(`${API_KEY}:${SECRET}`).toString("base64")}`;
  const cutoff = Date.now() - 24 * 60 * 60 * 1000;
  const candidates: { url: string; publicId: string }[] = [];
  let cursor: string | undefined;
  do {
    const params = new URLSearchParams({ prefix: "maakali/", max_results: "500", ...(cursor ? { next_cursor: cursor } : {}) });
    const res = await fetch(`https://api.cloudinary.com/v1_1/${CLOUD}/resources/image/upload?${params}`, {
      headers: { authorization: auth },
    });
    if (!res.ok) throw new Error(`Cloudinary listing failed: ${res.status}`);
    const json = await res.json();
    for (const r of json.resources ?? []) {
      if (new Date(r.created_at).getTime() < cutoff) candidates.push({ url: r.secure_url, publicId: r.public_id });
    }
    cursor = json.next_cursor;
  } while (cursor);

  await connectionDB();
  let deleted = 0;
  for (const { url, publicId } of candidates) {
    const pathPattern = new RegExp(escapeRegex(url.replace(/^https?:\/\//, "")));
    const variants = urlVariants(url);
    const used =
      (await Product.exists({ $or: [{ image: { $in: variants } }, { images: { $in: variants } }] })) ||
      (await Blog.exists({ $or: [{ image: { $in: variants } }, { description: pathPattern }] }));
    if (!used && (await destroyImage(publicId))) deleted++;
  }
  return { checked: candidates.length, deleted };
}
