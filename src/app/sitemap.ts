import type { MetadataRoute } from "next";
import { services } from "@/data/services";
import { SITE_URL } from "@/lib/seo";
import { getListedProducts, getLivePosts } from "@/lib/content";

// Regenerated at most hourly; admin edits refresh it immediately.
export const revalidate = 3600;

// Only real dates: database records use their own updatedAt. Static pages
// carry the date their content last changed (update when editing them).
const STATIC_PAGES: { path: string; lastModified?: string }[] = [
  { path: "/services" },
  { path: "/about", lastModified: "2026-12-09" },
  { path: "/contact", lastModified: "2026-12-09" },
  { path: "/how-to-order", lastModified: "2026-12-09" },
  { path: "/privacy-policy", lastModified: "2026-12-09" },
  { path: "/terms", lastModified: "2026-12-09" },
];

const latest = (dates: string[]) =>
  dates.length ? dates.reduce((a, b) => (a > b ? a : b)) : undefined;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [products, posts] = await Promise.all([getListedProducts(), getLivePosts()]);

  return [
    // The homepage and /product list products, so they change when one does.
    { url: `${SITE_URL}/`, lastModified: latest(products.map((p) => p.updatedAt)) },
    { url: `${SITE_URL}/product`, lastModified: latest(products.map((p) => p.updatedAt)) },
    { url: `${SITE_URL}/blog`, lastModified: latest(posts.map((p) => p.updatedAt)) },
    ...STATIC_PAGES.map((p) => ({ url: `${SITE_URL}${p.path}`, lastModified: p.lastModified })),
    ...services.map((s) => ({ url: `${SITE_URL}/services/${s.id}` })),
    ...products.map((p) => ({
      url: `${SITE_URL}/product/${p.slug}`,
      lastModified: p.updatedAt,
    })),
    ...posts.map((p) => ({ url: `${SITE_URL}/blog/${p.slug}`, lastModified: p.updatedAt })),
  ];
}
