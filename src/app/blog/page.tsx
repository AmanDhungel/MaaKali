import type { Metadata } from "next";
import BlogCards from "@/components/BlogCard";
import { pageMetadata, SITE_URL } from "@/lib/seo";
import { getLivePosts } from "@/lib/content";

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
        <div className="max-w-[1320px] mx-auto grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-[26px]">
          <BlogCards posts={posts} />
        </div>
      </section>
    </>
  );
}
