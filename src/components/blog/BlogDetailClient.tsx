import Image from "next/image";
import Link from "next/link";
import { Calendar, User, ArrowLeft, Facebook, Twitter } from "react-feather";
import { SITE_NAME, SITE_URL } from "@/lib/seo";
import type { PublicPost } from "@/lib/content";

interface Props {
  post: PublicPost;
  related: { href: string; label: string }[];
}

/**
 * Server-rendered article. Posts flagged as "draft" (a writing brief that
 * was published by mistake) show a short notice instead of the brief.
 */
const BlogDetailClient = ({ post, related }: Props) => {
  const shareUrl = `${SITE_URL}/blog/${post.slug}`;
  const isDraft = post.status === "draft";

  return (
    <div className="bg-offwhite min-h-screen">
      <div className="border-b border-border-light px-[6vw] py-4">
        <div className="max-w-[820px] mx-auto">
          <Link
            href="/blog"
            className="inline-flex items-center text-forest hover:text-mint font-semibold text-sm transition-colors"
          >
            <ArrowLeft className="h-4 w-4 mr-1.5" />
            Back to Blog
          </Link>
        </div>
      </div>

      <main className="max-w-[820px] mx-auto px-[6vw] py-14">
        <header className="mb-9">
          <span className="inline-block font-accent text-[11px] tracking-[.12em] text-forest border border-forest/40 px-3 py-1.5 mb-5">
            MAA KALI HARDWARE
          </span>
          <h1 className="text-[32px] md:text-[44px] font-black tracking-[-.02em] leading-[1.05] mb-5">
            {post.title}
          </h1>

          <div className="flex flex-wrap items-center gap-5 font-accent text-xs tracking-[.05em] text-body-muted mb-8">
            <span className="flex items-center">
              <User className="h-3.5 w-3.5 mr-2" />
              <Link href="/about" className="hover:text-forest">
                {SITE_NAME}
              </Link>
            </span>
            <span className="flex items-center">
              <Calendar className="h-3.5 w-3.5 mr-2" />
              <time dateTime={post.createdAt}>{new Date(post.createdAt).toDateString()}</time>
            </span>
          </div>

          {post.image && !isDraft && (
            <div className="border border-border-light overflow-hidden mb-8">
              <Image
                width={820}
                height={460}
                src={post.image}
                alt={post.title}
                sizes="(min-width: 900px) 820px, 100vw"
                priority
                className="w-full h-auto object-cover"
              />
            </div>
          )}
        </header>

        {isDraft ? (
          <p className="text-body-muted text-lg leading-relaxed">
            We&apos;re rewriting this guide. In the meantime, browse our other{" "}
            <Link href="/blog" className="text-forest font-semibold underline">
              guides
            </Link>{" "}
            or{" "}
            <Link href="/contact" className="text-forest font-semibold underline">
              ask us directly
            </Link>
            .
          </p>
        ) : (
          <article className="prose max-w-none prose-headings:font-black prose-a:text-forest">
            <div dangerouslySetInnerHTML={{ __html: post.html }} />

            {!!post.tags.length && (
              <div className="mt-12 flex flex-wrap gap-2 not-prose">
                {post.tags.map((tag) => (
                  <span
                    key={tag}
                    className="bg-white border border-border-light text-ink text-sm px-3 py-1.5"
                  >
                    #{tag}
                  </span>
                ))}
              </div>
            )}
          </article>
        )}

        <div className="mt-10 pt-8 border-t border-border-light">
          <h2 className="font-accent text-xs tracking-[.1em] text-body-muted mb-4">RELATED</h2>
          <div className="flex flex-wrap gap-4">
            {related.map((r) => (
              <Link
                key={r.href}
                href={r.href}
                className="text-forest hover:text-mint font-semibold text-sm underline underline-offset-2"
              >
                {r.label} →
              </Link>
            ))}
          </div>
        </div>

        <div className="flex flex-wrap justify-between items-center mt-8 pt-6 border-t border-border-light">
          <span className="font-accent text-xs tracking-[.1em] text-body-muted">
            SHARE THIS ARTICLE
          </span>
          <div className="flex gap-3">
            <a
              href={`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(shareUrl)}`}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Share on Facebook"
              className="w-9 h-9 flex items-center justify-center border border-border-light hover:border-forest hover:text-forest transition-colors"
            >
              <Facebook className="h-4 w-4" />
            </a>
            <a
              href={`https://twitter.com/intent/tweet?url=${encodeURIComponent(
                shareUrl
              )}&text=${encodeURIComponent(post.title)}`}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Share on X"
              className="w-9 h-9 flex items-center justify-center border border-border-light hover:border-forest hover:text-forest transition-colors"
            >
              <Twitter className="h-4 w-4" />
            </a>
          </div>
        </div>
      </main>
    </div>
  );
};

export default BlogDetailClient;
