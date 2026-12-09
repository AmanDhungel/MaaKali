import Image from "next/image";
import Link from "next/link";
import { Calendar, User, ArrowRight, Smile } from "react-feather";
import Reveal from "@/components/Reveal";
import type { PublicPost } from "@/lib/content";
import { SITE_NAME } from "@/lib/seo";

/** Server-rendered post cards: every post link is in the page HTML. */
const BlogCards = ({ posts }: { posts: PublicPost[] }) => {
  if (posts.length === 0) {
    return (
      <div className="col-span-full text-center py-16 bg-white border border-border-light">
        <Smile className="inline-block mb-3 h-10 w-10 text-forest" />
        <p className="text-lg font-bold text-ink">No blog posts available yet.</p>
      </div>
    );
  }

  return (
    <>
      {posts.map((post, i) => (
        <Reveal key={post._id} index={i % 8}>
          <Link
            href={`/blog/${post.slug}`}
            className="group bg-white border border-border-light h-full flex flex-col transition-all hover:-translate-y-1 hover:shadow-[0_20px_40px_rgba(10,20,29,.1)]"
          >
            <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#EEF4EF]">
              {post.image && (
                <Image
                  width={500}
                  height={300}
                  src={post.image}
                  alt={post.title}
                  sizes="(min-width: 1024px) 33vw, (min-width: 768px) 50vw, 100vw"
                  className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
              )}
            </div>

            <div className="p-6 flex flex-col gap-3 flex-1">
              <div className="flex flex-wrap items-center gap-4 font-accent text-[11px] tracking-[.06em] text-forest">
                <span className="flex items-center">
                  <Calendar className="h-3.5 w-3.5 mr-1.5" />
                  <time dateTime={post.createdAt}>
                    {new Intl.DateTimeFormat("en-US", {
                      day: "numeric",
                      month: "short",
                      year: "numeric",
                    }).format(new Date(post.createdAt))}
                  </time>
                </span>
                <span className="flex items-center">
                  <User className="h-3.5 w-3.5 mr-1.5" />
                  {SITE_NAME}
                </span>
              </div>

              <h2 className="text-[19px] font-extrabold leading-snug line-clamp-2">
                {post.title}
              </h2>

              <p className="text-[14px] leading-relaxed text-body-muted line-clamp-3">
                {post.excerpt}
              </p>

              <span className="mt-auto inline-flex items-center text-forest group-hover:text-mint font-bold text-sm">
                Read more
                <ArrowRight className="h-4 w-4 ml-2" />
              </span>
            </div>
          </Link>
        </Reveal>
      ))}
    </>
  );
};

export default BlogCards;
