import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import connectionDB from "@/connectDB/connectionDB";
import Blog from "@/models/Blog";
import { requireAdmin } from "@/lib/auth";
import { invalidId, isObjectId, notFound, readJson, serverError } from "@/lib/http";
import { BlogInput } from "@/lib/validation";
import { sanitizePostHtml } from "@/lib/sanitize";
import { currentPostSlug } from "@/lib/content";
import { cloudinaryUrlsIn, deleteImagesIfUnused } from "@/lib/cloudinary";

type Params = { params: Promise<{ blog: string }> };

interface StoredPost {
  _id: unknown;
  slug?: string;
  image?: string;
  description?: string;
}

const imagesOf = (post: { image?: string; description?: string }) => [
  post.image,
  ...cloudinaryUrlsIn(post.description),
];

export async function GET(_req: Request, { params }: Params) {
  const denied = await requireAdmin();
  if (denied) return denied;
  const { blog } = await params;
  if (!isObjectId(blog)) return invalidId();
  try {
    await connectionDB();
    const post = await Blog.findById(blog).lean();
    if (!post) return notFound("Blog post");
    return NextResponse.json(post);
  } catch (error) {
    return serverError(error, "blog get");
  }
}

export async function PATCH(req: Request, { params }: Params) {
  const denied = await requireAdmin();
  if (denied) return denied;
  const { blog } = await params;
  if (!isObjectId(blog)) return invalidId();
  const body = await readJson(req, BlogInput, 400_000);
  if (!body.ok) return body.response;
  try {
    await connectionDB();
    const existing = await Blog.findById(blog).select("slug image description").lean<StoredPost>();
    if (!existing) return notFound("Blog post");
    // Freeze the post's current URL before a title change can alter it.
    const slug = existing.slug || (await currentPostSlug(blog)) || undefined;

    const { title, excerpt, description, author, tags, image, relatedPosts } = body.data;
    const clean = sanitizePostHtml(description);
    const updated = await Blog.findByIdAndUpdate(
      blog,
      { slug, title, excerpt, description: clean, author, tags, image, relatedPosts },
      { returnDocument: "after", runValidators: true }
    ).lean();

    // Images no longer in the post (replaced cover, removed inline images).
    const kept = new Set(imagesOf({ image, description: clean }));
    await deleteImagesIfUnused(
      imagesOf(existing).filter((url) => url && !kept.has(url)),
      { blogId: blog }
    );

    revalidatePath("/", "layout");
    return NextResponse.json({ message: "Blog post updated", data: updated });
  } catch (error) {
    return serverError(error, "blog update");
  }
}

export async function DELETE(_req: Request, { params }: Params) {
  const denied = await requireAdmin();
  if (denied) return denied;
  const { blog } = await params;
  if (!isObjectId(blog)) return invalidId();
  try {
    await connectionDB();
    const deleted = await Blog.findByIdAndDelete(blog).lean<StoredPost>();
    if (!deleted) return notFound("Blog post");
    // Remove its cover and inline images from Cloudinary, unless reused elsewhere.
    await deleteImagesIfUnused(imagesOf(deleted), { blogId: blog });
    revalidatePath("/", "layout");
    return NextResponse.json({ message: "Blog post deleted" });
  } catch (error) {
    return serverError(error, "blog delete");
  }
}
