// Request schemas for the API. Unknown fields are dropped, strings are
// trimmed and length-limited, numbers are range-checked.
import { z } from "zod";

/** Image URL from Cloudinary (uploaded through /api/upload), or empty. */
export const imageUrl = z
  .string()
  .trim()
  .max(500)
  .refine(
    (u) => u === "" || /^https?:\/\/res\.cloudinary\.com\/[\w-]+\/image\/upload\//.test(u),
    "Upload the image with the image uploader."
  );

export const BlogInput = z.object({
  title: z.string().trim().min(3, "Title is too short").max(200),
  excerpt: z.string().trim().min(10, "Write a summary of at least 10 characters").max(400),
  description: z.string().min(1, "Content is required").max(300_000, "Content is too long"),
  author: z.string().trim().max(100).optional().default("Maa Kali Hardware"),
  tags: z.array(z.string().trim().min(1).max(50)).max(20).optional().default([]),
  image: imageUrl.refine((u) => u !== "", "A featured image is required"),
  relatedPosts: z.array(z.string().trim().max(100)).max(20).optional().default([]),
});
export type BlogInputType = z.infer<typeof BlogInput>;
