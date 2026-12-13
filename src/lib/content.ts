// Server-only data layer for public product and blog pages: one place that
// decides each record's URL slug, whether it is listed / indexable, and how
// its stored HTML is cleaned for display.
import { cache } from "react";
import connectionDB from "@/connectDB/connectionDB";
import Product from "@/models/Product";
import Blog from "@/models/Blog";
import { NOINDEX_POST_IDS, POST_REDIRECTS } from "@/data/contentPlan";
import { secureUrl } from "@/lib/seo";
import { sanitizePostHtml } from "@/lib/sanitize";

export const OBJECT_ID = /^[a-f0-9]{24}$/i;

/* ------------------------------------------------------------------ slugs */

export function slugify(input: string, maxLength = 70): string {
  const s = input
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/&/g, " and ")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
  if (s.length <= maxLength) return s;
  const cut = s.slice(0, maxLength);
  const lastDash = cut.lastIndexOf("-");
  return cut.slice(0, lastDash > 20 ? lastDash : maxLength).replace(/-+$/, "");
}

interface SlugSource {
  id: string;
  slug?: string | null;
  base: string;
}

/**
 * Stored slugs always win. Records without one get a slug derived from their
 * title, assigned oldest-first (ObjectIds sort by creation time) so an older
 * record keeps the plain slug and a later duplicate gets an ID suffix.
 */
function assignSlugs(items: SlugSource[], fallbackPrefix: string) {
  const bySlug = new Map<string, string>();
  const byId = new Map<string, string>();
  for (const it of items) {
    if (it.slug) {
      byId.set(it.id, it.slug);
      bySlug.set(it.slug, it.id);
    }
  }
  const rest = items.filter((i) => !i.slug).sort((a, b) => a.id.localeCompare(b.id));
  for (const it of rest) {
    let s = slugify(it.base) || `${fallbackPrefix}-${it.id.slice(-6)}`;
    if (bySlug.has(s) || OBJECT_ID.test(s)) s = `${s}-${it.id.slice(-6)}`;
    byId.set(it.id, s);
    bySlug.set(s, it.id);
  }
  return { byId, bySlug };
}

/** A slug for a brand-new record that does not clash with any current URL. */
function uniqueSlug(base: string, taken: Map<string, string>, fallbackPrefix: string) {
  const root = slugify(base) || `${fallbackPrefix}-${Date.now().toString(36)}`;
  let s = root;
  for (let n = 2; taken.has(s) || OBJECT_ID.test(s); n++) s = `${root}-${n}`;
  return s;
}

/* -------------------------------------------------------- content quality */

export function plainText(html: string): string {
  return (html || "")
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;|&#160;/gi, " ")
    .replace(/&[a-z#0-9]+;/gi, " ")
    .replace(/\s+/g, " ")
    .trim();
}

export function wordCount(text: string): number {
  return text ? text.split(" ").filter(Boolean).length : 0;
}

/** Keyboard-mash placeholder text such as "asdasdas". */
export function isJunkText(s?: string | null): boolean {
  return /(asdas|sdasd|asdsd|\basd|qwer|zxcv|hjas|jksd)/i.test(s ?? "");
}

const BRIEF_PHRASES =
  /\b(open by|open with|structure the (article|piece|post)|this (post|article) exists|the article should|close with|this is the (section|place)|include practical|bring national home decor|position(s)? national home decor|mention that|cover how|add a short section|split the piece|the piece)\b/gi;

/**
 * True when a post is a writing brief ("Open by…", "Structure the piece…")
 * that was published instead of the finished article. Such posts are kept
 * out of Google and the blog list until they are rewritten in the admin.
 */
export function looksLikeWritingBrief(text: string): boolean {
  const hits = new Set((text.match(BRIEF_PHRASES) ?? []).map((m) => m.toLowerCase()));
  return hits.size >= 3;
}

/**
 * Clean HTML saved by the rich-text editor: drop the "Powered by Froala"
 * badge, inline styles pasted from other sites (some posts carry a dark
 * background), editor data-attributes and empty paragraphs, and turn
 * bold-only paragraphs into real <h2> headings.
 */
export function cleanPostHtml(html: string): string {
  // Allow-list sanitize first (also removes the Froala badge), so nothing
  // unsafe can reach the page even for posts saved before sanitizing existed.
  let out = sanitizePostHtml(html)
    .replace(/\s(?:style|id|data-[\w-]+)=(?:"[^"]*"|'[^']*')/gi, "")
    .replace(/(<br\s*\/?>\s*){2,}/gi, "<br>")
    .replace(/<p>\s*(?:<br\s*\/?>\s*)*<\/p>/gi, "")
    .replace(
      /<p>\s*<(strong|b)>([^<]{2,90})<\/\1>\s*(?:<br\s*\/?>\s*)*<\/p>/gi,
      (match, _tag, text: string) =>
        /[.!?,;]$/.test(text.trim()) ? match : `<h2>${text.trim()}</h2>`
    );
  // Posts that only use <h3>/<h4> jump from the page <h1> straight to <h3>.
  if (!/<h2[\s>]/i.test(out) && /<h3[\s>]/i.test(out)) {
    out = out
      .replace(/<(\/?)h3(\s|>)/gi, "<$1h2$2")
      .replace(/<(\/?)h4(\s|>)/gi, "<$1h3$2");
  }
  return out.trim();
}

export interface TocEntry {
  id: string;
  text: string;
}

/** Give every <h2> an id and return them as a table of contents. */
export function addHeadingIds(html: string): { html: string; toc: TocEntry[] } {
  const toc: TocEntry[] = [];
  const used = new Set<string>();
  const out = html.replace(/<h2>([\s\S]*?)<\/h2>/gi, (_m, inner: string) => {
    const text = plainText(inner).replace(/^[^\p{L}\p{N}]+/u, "").trim();
    let id = slugify(text, 50) || `section-${toc.length + 1}`;
    for (let n = 2; used.has(id); n++) id = `${slugify(text, 50)}-${n}`;
    used.add(id);
    toc.push({ id, text });
    return `<h2 id="${id}">${inner}</h2>`;
  });
  return { html: out, toc };
}

/* ---------------------------------------------------------------- products */

const GENERIC_BRANDS = new Set(["local", "n/a", "na", "none", "-", "generic", "other"]);

/** "Godrej Rose Set": brand first, as people search for it. */
export function productDisplayName(p: { name: string; brand?: string | null }): string {
  const name = (p.name || "").trim();
  const brand = (p.brand || "").trim();
  if (!brand || GENERIC_BRANDS.has(brand.toLowerCase())) return name;
  if (name.toLowerCase().includes(brand.toLowerCase())) return name;
  return `${brand} ${name}`;
}

export interface PublicProduct {
  _id: string;
  slug: string;
  name: string;
  displayName: string;
  brand: string;
  category: string;
  price: string;
  originalPrice?: string;
  rating: string;
  inStock: string;
  isProductNew: string;
  /** Main photo (same as images[0]). */
  image: string;
  /** All photos, main first (up to 3). */
  images: string[];
  description: string;
  features: string;
  specifications: string;
  featureList: string[];
  specList: { name: string; value: string }[];
  /** False for placeholder records: hidden from lists, noindexed. */
  listed: boolean;
  /** False for stock-only items: no public page at all. */
  published: boolean;
  updatedAt: string;
}

interface RawProduct {
  _id: { toString(): string };
  slug?: string;
  name: string;
  brand?: string;
  category?: string;
  price?: number | string;
  originalPrice?: number | string | null;
  rating?: string;
  inStock?: string;
  isProductNew?: string;
  image?: string;
  images?: string[];
  description?: string;
  features?: string[] | string;
  specifications?: string;
  stock?: number | null;
  published?: boolean;
  updatedAt?: Date | string;
}

function idTime(id: string): string {
  return new Date(parseInt(id.slice(0, 8), 16) * 1000).toISOString();
}

function toPublicProduct(p: RawProduct, slug: string): PublicProduct {
  const id = p._id.toString();
  const rawFeatures = Array.isArray(p.features)
    ? p.features
    : String(p.features ?? "").split(",");
  const featureList = rawFeatures.map((f) => f.trim()).filter((f) => f && !isJunkText(f));
  const specText = String(p.specifications ?? "");
  const specList =
    isJunkText(specText) || /^no specifications?\.?$/i.test(specText.trim())
      ? []
      : specText
          .split(",")
          .map((s) => {
            const [name, ...value] = s.split(":");
            return { name: (name ?? "").trim(), value: value.join(":").trim() };
          })
          .filter((s) => s.name);
  const description = isJunkText(p.description) ? "" : String(p.description ?? "").trim();
  return {
    _id: id,
    slug,
    name: p.name.trim(),
    displayName: productDisplayName(p),
    brand: String(p.brand ?? "").trim(),
    category: String(p.category ?? "").trim(),
    price: String(p.price ?? ""),
    originalPrice:
      p.originalPrice != null && p.originalPrice !== "" ? String(p.originalPrice) : undefined,
    rating: String(p.rating ?? ""),
    // Tracked stock decides availability; otherwise the manual flag.
    inStock:
      typeof p.stock === "number" ? String(p.stock > 0) : String(p.inStock ?? "true"),
    isProductNew: String(p.isProductNew ?? "false"),
    image: secureUrl(p.images?.[0] || p.image),
    images: (p.images?.length ? p.images : p.image ? [p.image] : []).filter(Boolean).map((u) => secureUrl(u)),
    description,
    features: featureList.join(", "),
    specifications: specList.length ? specText : "",
    featureList,
    specList,
    listed: p.published !== false && !isJunkText(p.description) && !isJunkText(p.name),
    published: p.published !== false,
    updatedAt: p.updatedAt ? new Date(p.updatedAt).toISOString() : idTime(id),
  };
}

async function loadProducts() {
  await connectionDB();
  // All products are loaded so slugs stay unique, but private fields such
  // as cost price are never selected. Stock-only items are filtered out in
  // getProducts below, so they never reach the public site.
  const docs = (await Product.find()
    .select("-costPrice -lowStockAt")
    .lean()) as unknown as RawProduct[];
  const { byId, bySlug } = assignSlugs(
    docs.map((d) => ({ id: d._id.toString(), slug: d.slug, base: productDisplayName(d) })),
    "product"
  );
  return { docs, byId, bySlug };
}

/** Website products (listed and unlisted), newest first. Empty if the DB is down. */
export const getProducts = cache(async (): Promise<PublicProduct[]> => {
  try {
    const { docs, byId } = await loadProducts();
    return docs
      .filter((d) => d.published !== false)
      .map((d) => toPublicProduct(d, byId.get(d._id.toString())!))
      .sort((a, b) => b._id.localeCompare(a._id));
  } catch {
    return [];
  }
});

export async function getListedProducts() {
  return (await getProducts()).filter((p) => p.listed);
}

/** Resolve /product/<param>: a slug, or an old ID URL that must redirect. */
export async function getProductByParam(param: string) {
  const all = await getProducts();
  const product = OBJECT_ID.test(param)
    ? all.find((p) => p._id === param.toLowerCase())
    : all.find((p) => p.slug === param);
  return { product: product ?? null, isLegacyIdUrl: OBJECT_ID.test(param) };
}

/** Slug to store on a product created through the admin. */
export async function slugForNewProduct(p: { name: string; brand?: string }) {
  const { bySlug } = await loadProducts();
  return uniqueSlug(productDisplayName(p), bySlug, "product");
}

/** Current slug of an existing product, so an edit can freeze its URL. */
export async function currentProductSlug(id: string) {
  const { byId } = await loadProducts();
  return byId.get(id) ?? null;
}

/* ------------------------------------------------------------------ posts */

export type PostStatus = "live" | "noindex" | "draft" | "redirect";

export interface PublicPost {
  _id: string;
  slug: string;
  title: string;
  excerpt: string;
  image: string;
  tags: string[];
  createdAt: string;
  updatedAt: string;
  html: string;
  /** H2 headings of the article, for the table of contents. */
  toc: TocEntry[];
  words: number;
  readingMinutes: number;
  /** live: listed + indexed. noindex: online but kept out of Google.
   *  draft: a writing brief, not shown. redirect: merged into redirectTo. */
  status: PostStatus;
  redirectTo?: string;
}

interface RawPost {
  _id: { toString(): string };
  slug?: string;
  title: string;
  excerpt?: string;
  description?: string;
  image?: string;
  tags?: string[];
  createdAt?: Date | string;
  updatedAt?: Date | string;
}

async function loadPosts() {
  await connectionDB();
  const docs = (await Blog.find().lean()) as unknown as RawPost[];
  const { byId, bySlug } = assignSlugs(
    docs.map((d) => ({ id: d._id.toString(), slug: d.slug, base: d.title })),
    "post"
  );
  return { docs, byId, bySlug };
}

/** All posts with their status, newest first. Empty if the DB is down. */
export const getPosts = cache(async (): Promise<PublicPost[]> => {
  try {
    const { docs, byId } = await loadPosts();
    return docs
      .map((d): PublicPost => {
        const id = d._id.toString();
        const text = plainText(d.description ?? "");
        const target = POST_REDIRECTS[id];
        let redirectTo: string | undefined;
        if (target) {
          redirectTo = target.startsWith("post:")
            ? `/blog/${byId.get(target.slice(5)) ?? target.slice(5)}`
            : target;
        }
        const status: PostStatus = redirectTo
          ? "redirect"
          : looksLikeWritingBrief(text)
          ? "draft"
          : NOINDEX_POST_IDS.has(id)
          ? "noindex"
          : "live";
        const created = d.createdAt ? new Date(d.createdAt).toISOString() : idTime(id);
        const words = wordCount(text);
        const { html, toc } = addHeadingIds(cleanPostHtml(d.description ?? ""));
        return {
          _id: id,
          slug: byId.get(id)!,
          title: d.title.trim(),
          excerpt: (d.excerpt ?? "").trim(),
          image: secureUrl(d.image),
          tags: d.tags ?? [],
          createdAt: created,
          updatedAt: d.updatedAt ? new Date(d.updatedAt).toISOString() : created,
          html,
          toc,
          words,
          // ~200 words a minute for practical, skimmable reading.
          readingMinutes: Math.max(1, Math.round(words / 200)),
          status,
          redirectTo,
        };
      })
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  } catch {
    return [];
  }
});

export async function getLivePosts() {
  return (await getPosts()).filter((p) => p.status === "live");
}

/** Resolve /blog/<param>: a slug, or an old ID URL that must redirect. */
export async function getPostByParam(param: string) {
  const all = await getPosts();
  const post = OBJECT_ID.test(param)
    ? all.find((p) => p._id === param.toLowerCase())
    : all.find((p) => p.slug === param);
  return { post: post ?? null, isLegacyIdUrl: OBJECT_ID.test(param) };
}

export async function slugForNewPost(title: string) {
  const { bySlug } = await loadPosts();
  return uniqueSlug(title, bySlug, "post");
}

export async function currentPostSlug(id: string) {
  const { byId } = await loadPosts();
  return byId.get(id) ?? null;
}
