"use client";
import Link from "next/link";
import { useMemo, useState } from "react";
import { toast } from "react-toastify";
import { useQueryClient } from "@tanstack/react-query";
import { Edit2, ExternalLink, Plus, Trash2 } from "react-feather";
import { DeleteBlog, GETBlogs } from "@/services/blog.services";
import AdminPageHeader from "@/components/admin/AdminPageHeader";
import { buttonClass, ConfirmButton, EmptyState, PageLoader, SearchInput } from "@/components/admin/ui";
import { KEY } from "@/lib/Keys";

interface PostRow {
  _id: string;
  title: string;
  slug?: string;
  image?: string;
  tags?: string[];
  createdAt?: string;
  updatedAt?: string;
}

export default function AdminBlogPage() {
  const { data, isLoading } = GETBlogs();
  const { mutateAsync: deleteBlog } = DeleteBlog();
  const queryClient = useQueryClient();
  const [search, setSearch] = useState("");

  const posts = useMemo(() => {
    const list = (data as unknown as PostRow[]) ?? [];
    const q = search.trim().toLowerCase();
    return q ? list.filter((p) => p.title.toLowerCase().includes(q)) : list;
  }, [data, search]);

  return (
    <div>
      <AdminPageHeader
        eyebrow="CONTENT"
        title="Blog posts"
        action={{ label: "New post", href: "/admin/addblog", icon: <Plus className="h-4 w-4" /> }}
      />
      <div className="flex gap-3 mb-4">
        <SearchInput value={search} onChange={setSearch} placeholder="Search posts by title" />
      </div>
      {isLoading ? (
        <PageLoader />
      ) : posts.length === 0 ? (
        <EmptyState
          title={search ? "No posts match your search" : "No blog posts yet"}
          action={
            <Link href="/admin/addblog" className={buttonClass.primary}>
              Write the first post
            </Link>
          }
        />
      ) : (
        <div className="bg-white border border-border-light divide-y divide-border-light">
          {posts.map((post) => (
            <div key={post._id} className="flex items-center gap-4 p-4">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={(post.image ?? "").replace(/^http:/, "https:")}
                alt=""
                className="w-20 h-14 object-cover bg-offwhite border border-border-light shrink-0"
              />
              <div className="flex-1 min-w-0">
                <p className="font-extrabold text-ink truncate">{post.title}</p>
                <p className="text-xs text-body-muted mt-0.5">
                  {post.updatedAt ? `Updated ${new Date(post.updatedAt).toLocaleDateString("en-GB")}` : ""}
                  {post.tags?.length ? ` · ${post.tags.slice(0, 4).join(", ")}` : ""}
                </p>
              </div>
              <div className="flex gap-2 shrink-0">
                {post.slug && (
                  <a href={`/blog/${post.slug}`} target="_blank" rel="noopener noreferrer" className={buttonClass.small} title="View on site">
                    <ExternalLink className="h-3.5 w-3.5" />
                  </a>
                )}
                <Link href={`/admin/editblog/${post._id}`} className={buttonClass.small}>
                  <Edit2 className="h-3.5 w-3.5" /> Edit
                </Link>
                <ConfirmButton
                  label={<><Trash2 className="h-3.5 w-3.5" /> Delete</>}
                  title="Delete this post?"
                  description={`"${post.title}" will be removed from the site, and its images deleted from Cloudinary. This cannot be undone.`}
                  onConfirm={async () => {
                    try {
                      await deleteBlog(post._id);
                      toast.success("Post deleted");
                      queryClient.invalidateQueries({ queryKey: [KEY.Blog] });
                    } catch {
                      toast.error("Could not delete the post");
                    }
                  }}
                />
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
