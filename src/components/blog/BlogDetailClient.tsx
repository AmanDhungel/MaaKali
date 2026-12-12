import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, Clock, Facebook, Twitter } from "react-feather";
import { BUSINESS, SITE_NAME, SITE_URL } from "@/lib/seo";
import type { PublicPost } from "@/lib/content";

interface Props {
  post: PublicPost;
  /** Service and page links that match this post's topic. */
  related: { href: string; label: string }[];
  /** Other live guides to read next. */
  morePosts: PublicPost[];
}

const formatDate = (iso: string) =>
  new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "long", year: "numeric" }).format(
    new Date(iso)
  );

/** Shown beside long guides and under short ones. */
function HelpCard({ related }: { related: Props["related"] }) {
  return (
    <div className="bg-ink text-white p-6">
      <div className="font-accent text-[11px] tracking-[.14em] text-mint mb-2">NEED IT DONE?</div>
      <p className="font-extrabold text-[18px] leading-snug mb-4">
        Our Bhaktapur team can supply the materials and do the work.
      </p>
      <ul className="space-y-2 mb-5">
        {related.map((r) => (
          <li key={r.href}>
            <Link href={r.href} className="text-mint hover:underline font-semibold text-[15px]">
              {r.label} →
            </Link>
          </li>
        ))}
      </ul>
      <a
        href={`tel:${BUSINESS.telephone}`}
        className="block text-center bg-forest hover:bg-mint hover:text-ink font-bold py-3 transition-colors"
      >
        Call {BUSINESS.telephoneDisplay}
      </a>
    </div>
  );
}

/**
 * Server-rendered article. Long guides (3+ sections) get a sticky table of
 * contents; short posts stay single-column. Posts flagged as "draft" (a
 * writing brief published by mistake) show a short notice instead.
 */
const BlogDetailClient = ({ post, related, morePosts }: Props) => {
  const shareUrl = `${SITE_URL}/blog/${post.slug}`;
  const isDraft = post.status === "draft";
  const isGuide = !isDraft && post.toc.length >= 3;
  const updated =
    new Date(post.updatedAt).getTime() - new Date(post.createdAt).getTime() > 86_400_000;

  const article = isDraft ? (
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
    <article className="prose max-w-none">
      <div dangerouslySetInnerHTML={{ __html: post.html }} />
    </article>
  );

  return (
    <div className="bg-offwhite min-h-screen">
      <div className="border-b border-border-light px-[6vw] py-4 bg-white">
        <div className="max-w-[1100px] mx-auto">
          <Link
            href="/blog"
            className="inline-flex items-center text-forest hover:text-mint font-semibold text-sm transition-colors"
          >
            <ArrowLeft className="h-4 w-4 mr-1.5" />
            All guides
          </Link>
        </div>
      </div>

      <main className={`mx-auto px-[6vw] py-14 ${isGuide ? "max-w-[1100px]" : "max-w-[820px]"}`}>
        <header className={`mb-10 ${isGuide ? "max-w-[820px]" : ""}`}>
          <span className="inline-block font-accent text-[11px] tracking-[.12em] text-forest border border-forest/40 px-3 py-1.5 mb-5">
            {isGuide ? "GUIDE" : "TIPS"}
          </span>
          <h1 className="text-[32px] md:text-[46px] font-black tracking-[-.02em] leading-[1.05] mb-5">
            {post.title}
          </h1>
          {post.excerpt && !isDraft && (
            <p className="text-[18px] text-body-muted leading-relaxed mb-6">{post.excerpt}</p>
          )}
          <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-body-muted">
            <span>
              By{" "}
              <Link href="/about" className="text-ink font-semibold hover:text-forest">
                {SITE_NAME}
              </Link>
            </span>
            <time dateTime={post.createdAt}>{formatDate(post.createdAt)}</time>
            {updated && <span>Updated {formatDate(post.updatedAt)}</span>}
            {!isDraft && (
              <span className="inline-flex items-center gap-1.5">
                <Clock className="h-3.5 w-3.5" />
                {post.readingMinutes} min read
              </span>
            )}
          </div>
        </header>

        {post.image && !isDraft && (
          <div className="border border-border-light overflow-hidden mb-12 bg-white">
            <Image
              width={1100}
              height={560}
              src={post.image}
              alt={post.title}
              sizes="(min-width: 1180px) 1100px, 100vw"
              priority
              className="w-full h-auto max-h-[520px] object-cover"
            />
          </div>
        )}

        {isGuide ? (
          <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_280px] gap-12 items-start">
            <div>{article}</div>
            <aside className="lg:sticky lg:top-[130px] space-y-6 order-first lg:order-none">
              <nav aria-label="In this guide" className="bg-white border border-border-light p-6">
                <div className="font-accent text-[11px] tracking-[.14em] text-forest mb-3">
                  IN THIS GUIDE
                </div>
                <ol className="space-y-2.5 text-[15px]">
                  {post.toc.map((t) => (
                    <li key={t.id}>
                      <a href={`#${t.id}`} className="text-ink hover:text-forest leading-snug block">
                        {t.text}
                      </a>
                    </li>
                  ))}
                </ol>
              </nav>
              <div className="hidden lg:block">
                <HelpCard related={related} />
              </div>
            </aside>
          </div>
        ) : (
          article
        )}

        <div className={`mt-12 ${isGuide ? "lg:hidden" : ""}`}>
          <HelpCard related={related} />
        </div>

        <div className="flex flex-wrap justify-between items-center mt-10 pt-6 border-t border-border-light">
          <span className="font-accent text-xs tracking-[.1em] text-body-muted">
            SHARE THIS GUIDE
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

      {morePosts.length > 0 && (
        <section className="bg-white border-t border-border-light px-[6vw] py-16">
          <div className="max-w-[1100px] mx-auto">
            <h2 className="text-[24px] font-black mb-6">More guides</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              {morePosts.map((p) => (
                <Link
                  key={p._id}
                  href={`/blog/${p.slug}`}
                  className="border border-border-light hover:border-forest p-5 transition-colors"
                >
                  <h3 className="font-extrabold text-[17px] leading-snug mb-2">{p.title}</h3>
                  <p className="text-body-muted text-sm leading-relaxed line-clamp-3">{p.excerpt}</p>
                  <span className="inline-flex items-center gap-1.5 text-xs text-body-muted mt-3">
                    <Clock className="h-3 w-3" />
                    {p.readingMinutes} min read
                  </span>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}
    </div>
  );
};

export default BlogDetailClient;
