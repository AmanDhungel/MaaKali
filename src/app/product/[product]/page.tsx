import type { Metadata } from "next";
import Link from "next/link";
import { notFound, permanentRedirect } from "next/navigation";
import ProductDetailClient from "@/components/product/ProductDetailClient";
import { BUSINESS, HOURS, pageMetadata, SITE_NAME, SITE_URL } from "@/lib/seo";
import { getProductByParam, getProducts } from "@/lib/content";
import { BUSINESS_REF } from "@/components/StructuredData";
import { services, SERVICE_TO_PRODUCT_CATEGORY } from "@/data/services";

// Cache the server-rendered page for 1 hour (ISR); admin edits refresh it at once.
export const revalidate = 3600;

// No pages are built ahead of time; each is rendered on its first request and
// then cached (ISR) instead of hitting the database on every visit.
export async function generateStaticParams() {
  return [];
}

type Params = { params: Promise<{ product: string }> };

/** The service whose team installs this kind of product, if there is one. */
function relatedService(category: string) {
  const id = Object.entries(SERVICE_TO_PRODUCT_CATEGORY).find(
    ([, cat]) => cat.toLowerCase() === category.toLowerCase()
  )?.[0];
  return services.find((s) => s.id === id);
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { product: param } = await params;
  const { product } = await getProductByParam(param);
  if (!product) return { title: "Product not found" };

  const price = Number(product.price).toLocaleString();
  return pageMetadata({
    title: `${product.displayName} Price in Nepal`,
    description: `${product.displayName} price in Nepal: Rs. ${price}. Buy at ${SITE_NAME}, Radhe Radhe, Bhaktapur. Call to check stock, or order online and pay with eSewa.`,
    path: `/product/${product.slug}`,
    images: [product.image],
    // Placeholder records stay reachable but out of Google until fixed.
    noindex: !product.listed,
  });
}

export default async function SingleProductPage({ params }: Params) {
  const { product: param } = await params;
  const { product, isLegacyIdUrl } = await getProductByParam(param);
  if (!product) notFound();
  // Old /product/<database id> links move permanently to the readable URL.
  if (isLegacyIdUrl) permanentRedirect(`/product/${product.slug}`);

  const related = (await getProducts())
    .filter((p) => p.listed && p._id !== product._id && p.category === product.category)
    .slice(0, 4);
  const service = relatedService(product.category);
  const url = `${SITE_URL}/product/${product.slug}`;

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    "@id": `${url}#product`,
    url,
    sku: product._id,
    name: product.displayName,
    image: product.image,
    description:
      product.description ||
      `${product.displayName}, sold at ${SITE_NAME} in Radhe Radhe, Bhaktapur.`,
    brand: { "@type": "Brand", name: product.brand },
    category: product.category,
    offers: {
      "@type": "Offer",
      url,
      priceCurrency: "NPR",
      price: Number(product.price),
      itemCondition: "https://schema.org/NewCondition",
      availability:
        product.inStock === "true"
          ? "https://schema.org/InStock"
          : "https://schema.org/OutOfStock",
      seller: BUSINESS_REF,
    },
  };

  const breadcrumbLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: SITE_URL },
      { "@type": "ListItem", position: 2, name: "Products", item: `${SITE_URL}/product` },
      { "@type": "ListItem", position: 3, name: product.displayName, item: url },
    ],
  };

  return (
    <>
      <script
        type="application/ld+json"
        // eslint-disable-next-line react/no-danger
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <script
        type="application/ld+json"
        // eslint-disable-next-line react/no-danger
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbLd) }}
      />
      <ProductDetailClient product={product} related={related} />

      <section className="bg-white border-t border-border-light px-[6vw] py-16">
        <div className="max-w-[900px] mx-auto">
          <h2 className="text-2xl font-black mb-4">
            Buying {product.displayName} in Bhaktapur
          </h2>
          <p className="text-body-muted leading-relaxed mb-4">
            {product.displayName} is available at {SITE_NAME}, {BUSINESS.addressLine}, for Rs.{" "}
            {Number(product.price).toLocaleString()}. Prices and stock can change, so call{" "}
            <a href={`tel:${BUSINESS.telephone}`} className="text-forest font-semibold">
              {BUSINESS.telephoneDisplay}
            </a>{" "}
            or{" "}
            <a href={`tel:${BUSINESS.mobile}`} className="text-forest font-semibold">
              {BUSINESS.mobileDisplay}
            </a>{" "}
            to confirm before you visit, or add it to your cart and pay online with eSewa.
          </p>
          <p className="text-body-muted leading-relaxed mb-6">
            Store hours: {HOURS.lines.join(" · ")}.
            {service && (
              <>
                {" "}
                Need it fitted? Our{" "}
                <Link href={`/services/${service.id}`} className="text-forest font-semibold underline">
                  {service.name.toLowerCase()}
                </Link>{" "}
                team supplies and installs across the Kathmandu Valley.
              </>
            )}
          </p>
          <div className="flex flex-wrap gap-3">
            <Link
              href="/how-to-order"
              className="bg-forest hover:bg-mint hover:text-ink text-white font-bold px-6 py-3 transition-colors"
            >
              How to order &amp; delivery →
            </Link>
            <Link
              href="/contact"
              className="border border-ink/20 hover:border-forest font-bold px-6 py-3 transition-colors"
            >
              Directions &amp; contact
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
