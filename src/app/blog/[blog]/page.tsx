import type { Metadata } from "next";
import { notFound, permanentRedirect } from "next/navigation";
import BlogDetailClient from "@/components/blog/BlogDetailClient";
import { pageMetadata, SITE_URL } from "@/lib/seo";
import { getLivePosts, getPostByParam } from "@/lib/content";
import { BUSINESS_REF } from "@/components/StructuredData";
import { DEFAULT_RELATED_LINKS, RELATED_LINKS } from "@/data/contentPlan";

// Cache the server-rendered page for 1 hour (ISR); admin edits refresh it at once.
export const revalidate = 3600;

// No pages are built ahead of time; each is rendered on its first request and
// then cached (ISR) instead of hitting the database on every visit.
export async function generateStaticParams() {
  return [];
}

type Params = { params: Promise<{ blog: string }> };

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { blog: param } = await params;
  const { post } = await getPostByParam(param);
  if (!post || post.status === "redirect") return { title: "Blog" };

  return pageMetadata({
    title: post.title,
    description: post.excerpt || post.title,
    path: `/blog/${post.slug}`,
    images: [post.image],
    openGraph: {
      type: "article",
      publishedTime: post.createdAt,
      modifiedTime: post.updatedAt,
      tags: post.tags,
    },
    // Festival greetings and unfinished drafts stay out of Google.
    noindex: post.status !== "live",
  });
}

export default async function SingleBlogPage({ params }: Params) {
  const { blog: param } = await params;
  const { post, isLegacyIdUrl } = await getPostByParam(param);
  if (!post) notFound();
  // Merged posts move permanently to the page that absorbed them.
  if (post.redirectTo) permanentRedirect(post.redirectTo);
  // Old /blog/<database id> links move permanently to the readable URL.
  if (isLegacyIdUrl) permanentRedirect(`/blog/${post.slug}`);

  // Other live guides, those sharing a tag with this post first.
  const tags = new Set(post.tags.map((t) => t.toLowerCase()));
  const morePosts = (await getLivePosts())
    .filter((p) => p._id !== post._id)
    .map((p) => ({ p, shared: p.tags.filter((t) => tags.has(t.toLowerCase())).length }))
    .sort((a, b) => b.shared - a.shared || b.p.createdAt.localeCompare(a.p.createdAt))
    .slice(0, 3)
    .map(({ p }) => p);

  const url = `${SITE_URL}/blog/${post.slug}`;
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: post.title.slice(0, 110),
    description: post.excerpt,
    image: post.image || undefined,
    author: BUSINESS_REF,
    publisher: BUSINESS_REF,
    datePublished: post.createdAt,
    dateModified: post.updatedAt,
    mainEntityOfPage: url,
    keywords: post.tags.join(", ") || undefined,
  };

  const breadcrumbLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: SITE_URL },
      { "@type": "ListItem", position: 2, name: "Blog", item: `${SITE_URL}/blog` },
      { "@type": "ListItem", position: 3, name: post.title, item: url },
    ],
  };

  return (
    <>
      {post.status === "live" && (
        <script
          type="application/ld+json"
          // eslint-disable-next-line react/no-danger
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
      )}
      <script
        type="application/ld+json"
        // eslint-disable-next-line react/no-danger
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbLd) }}
      />
      <BlogDetailClient
        post={post}
        related={RELATED_LINKS[post._id] ?? DEFAULT_RELATED_LINKS}
        morePosts={morePosts}
      />
    </>
  );
}
