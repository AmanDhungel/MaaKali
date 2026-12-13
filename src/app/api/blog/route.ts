import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import connectionDB from "@/connectDB/connectionDB";
import Blog from "@/models/Blog";
import { requireAdmin } from "@/lib/auth";
import { readJson, serverError } from "@/lib/http";
import { BlogInput } from "@/lib/validation";
import { sanitizePostHtml } from "@/lib/sanitize";
import { slugForNewPost } from "@/lib/content";

/** Admin list of posts, newest first (without the full content). */
export async function GET() {
  const denied = await requireAdmin();
  if (denied) return denied;
  try {
    await connectionDB();
    const posts = await Blog.find()
      .select("title slug excerpt author tags image createdAt updatedAt")
      .sort({ createdAt: -1 })
      .lean();
    return NextResponse.json(posts);
  } catch (error) {
    return serverError(error, "blog list");
  }
}

export async function POST(req: Request) {
  const denied = await requireAdmin();
  if (denied) return denied;
  const body = await readJson(req, BlogInput, 400_000);
  if (!body.ok) return body.response;
  try {
    await connectionDB();
    const { title, excerpt, description, author, tags, image, relatedPosts } = body.data;
    const blog = await Blog.create({
      title,
      slug: await slugForNewPost(title),
      excerpt,
      description: sanitizePostHtml(description),
      author,
      tags,
      image,
      relatedPosts,
    });
    // Refresh the cached blog list and sitemap right away.
    revalidatePath("/", "layout");
    return NextResponse.json(blog, { status: 201 });
  } catch (error) {
    return serverError(error, "blog create");
  }
}
