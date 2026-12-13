import { z } from "zod";

export const BlogFormType = z.object({
  _id: z.string().optional(),
  title: z.string().trim().min(3, "Title is too short").max(200),
  excerpt: z.string().trim().min(10, "Write a summary of at least 10 characters").max(400),
  description: z.string().min(1, "Content is required"),
  author: z.string().trim().max(100).optional(),
  tags: z.array(z.string()).max(20),
  image: z.string().min(1, "A featured image is required"),
  createdAt: z.string().optional(),
  relatedPosts: z.array(z.string()).optional(),
});

export type BlogPostFormProps = z.infer<typeof BlogFormType>;
