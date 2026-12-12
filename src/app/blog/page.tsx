import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import BlogCards from "@/components/BlogCard";
import { pageMetadata, SITE_URL } from "@/lib/seo";
import { getLivePosts, type PublicPost } from "@/lib/content";

// Server-rendered list (ISR) so every post link is in the HTML crawlers get.
export const revalidate = 3600;

export const metadata: Metadata = pageMetadata({
  title: "Home Building & Repair Guides",
  description:
    "Practical guides on plumbing, leaks, geysers, tools and home repairs in Nepal, from Maa Kali Hardware, a family-run hardware store in Bhaktapur.",
  path: "/blog",
});

const breadcrumbLd = {
  "@context": "https://schema.org",
  "@type": "BreadcrumbList",
  itemListElement: [
    { "@type": "ListItem", position: 1, name: "Home", item: SITE_URL },
    { "@type": "ListItem", position: 2, name: "Blog", item: `${SITE_URL}/blog` },
  ],
};

/** The newest guide, shown large above the rest. */
function FeaturedPost({ post }: { post: PublicPost }) {
  return (
    <Link
      href={`/blog/${post.slug}`}
      className="group grid grid-cols-1 lg:grid-cols-[1.2fr_1fr] bg-white border border-border-light hover:border-forest transition-colors mb-10"
    >
      <div className="relative aspect-[16/9] lg:aspect-auto lg:min-h-[340px] bg-[#EEF4EF] overflow-hidden">
        {post.image && (
          <Image
            src={post.image}
            alt={post.title}
            fill
            priority
            sizes="(min-width: 1024px) 700px, 100vw"
            className="object-cover transition-transform duration-500 group-hover:scale-105"
          />
        )}
      </div>
      <div className="p-8 lg:p-10 flex flex-col justify-center">
        <div className="font-accent text-[11px] tracking-[.14em] text-forest mb-3">
          LATEST GUIDE · {post.readingMinutes} MIN READ
        </div>
        <h2 className="text-[26px] lg:text-[32px] font-black leading-tight mb-4">{post.title}</h2>
        <p className="text-body-muted leading-relaxed mb-6 line-clamp-4">{post.excerpt}</p>
        <span className="font-bold text-forest group-hover:text-mint">Read the guide →</span>
      </div>
    </Link>
  );
}

export default async function BlogPage() {
  const posts = await getLivePosts();
  return (
    <>
      <script
        type="application/ld+json"
        // eslint-disable-next-line react/no-danger
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbLd) }}
      />
      <section className="bg-ink text-white px-[6vw] pt-20 pb-16">
        <div className="max-w-[1320px] mx-auto">
          <div className="font-accent text-xs tracking-[.2em] text-mint mb-4">BLOG / GUIDES</div>
          <h1 className="font-black tracking-[-.02em] leading-[1.02] mb-4 text-[clamp(34px,5vw,64px)]">
            Home building &amp; repair guides
          </h1>
          <p className="text-white/72 max-w-[640px] text-[17px] leading-relaxed">
            Practical advice from our Bhaktapur hardware store on plumbing, leaks, geysers, tools
            and keeping your home in good repair.
          </p>
        </div>
      </section>
      <section className="bg-offwhite px-[6vw] py-[80px]">
        <div className="max-w-[1320px] mx-auto">
          {posts[0] && <FeaturedPost post={posts[0]} />}
          {posts.length !== 1 && (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-[26px]">
              <BlogCards posts={posts.slice(1)} />
            </div>
          )}
        </div>
      </section>
    </>
  );
}
