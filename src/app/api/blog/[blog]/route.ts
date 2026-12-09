import connectionDB from "@/connectDB/connectionDB";
import { requireAdmin } from "@/lib/auth";
import Blog from "@/models/Blog";
import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { revalidatePath } from "next/cache";
import { currentPostSlug } from "@/lib/content";

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ blog: string }> }
) {
  const denied = await requireAdmin();
  if (denied) return denied;
  const { blog } = await params;

  try {
    await connectionDB();
    const deletedBlog = await Blog.findByIdAndDelete(blog);

    if (!deletedBlog) {
      return NextResponse.json({ message: "Blog not found" }, { status: 404 });
    }

    revalidatePath("/", "layout");
    return NextResponse.json(deletedBlog, { status: 200 });
  } catch (error) {
    return NextResponse.json(
      {
        message: "Something went wrong",
        error: error instanceof Error ? error.message : String(error),
      },
      { status: 500 }
    );
  }
}

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ blog: string }> }
) {
  await connectionDB();
  const { blog } = await params;
  const blogdata = await Blog.findById(blog);
  try {
    return NextResponse.json(blogdata, { status: 200 });
  } catch (error) {
    return NextResponse.json(
      {
        message: "Something went wrong",
        error: error instanceof Error ? error.message : String(error),
      },
      { status: 500 }
    );
  }
}

export async function PATCH(
  req: Request,
  { params }: { params: Promise<{ blog: string }> }
) {
  const denied = await requireAdmin();
  if (denied) return denied;
  const { blog } = await params;
  const body = await req.json();
  const {
    title,
    author,
    description,
    comments,
    excerpt,
    image,
    tags,
    relatedPosts,
  } = body;
  try {
    await connectionDB();
    // Freeze the post's current URL before a title change can alter it.
    const existing = await Blog.findById(blog).select("slug").lean<{ slug?: string }>();
    const slug = existing?.slug || (await currentPostSlug(blog)) || undefined;
    const res = await Blog.findByIdAndUpdate(blog, {
      slug,
      title,
      author,
      description,
      comments,
      excerpt,
      image,
      tags,
      relatedPosts,
    });
    revalidatePath("/", "layout");
    return NextResponse.json({
      message: "blog updated successfully",
      data: res,
      status: 200,
    });
  } catch (error) {
    return NextResponse.json({
      message: "blog could not be updated",
      data: null,
      status: 500,
    });
  }
}
