import type { Metadata } from "next";
import ProductShowcase from "@/components/Product";
import { BUSINESS, pageMetadata, SITE_URL } from "@/lib/seo";
import { getListedProducts } from "@/lib/content";

// Server-rendered list (ISR) so every product link is in the HTML crawlers get.
export const revalidate = 3600;

export const metadata: Metadata = pageMetadata({
  title: "Hardware, Plumbing, Electrical & Paint Products in Bhaktapur",
  description:
    "Hardware, plumbing, electrical and paint products from Maa Kali Hardware, Radhe Radhe, Bhaktapur. Call to check stock of the 12,000+ items in our store.",
  path: "/product",
});

const breadcrumbLd = {
  "@context": "https://schema.org",
  "@type": "BreadcrumbList",
  itemListElement: [
    { "@type": "ListItem", position: 1, name: "Home", item: SITE_URL },
    { "@type": "ListItem", position: 2, name: "Products", item: `${SITE_URL}/product` },
  ],
};

export default async function ProductPage() {
  const products = await getListedProducts();
  return (
    <>
      <script
        type="application/ld+json"
        // eslint-disable-next-line react/no-danger
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbLd) }}
      />
      <section className="bg-ink text-white px-[6vw] pt-20 pb-16">
        <div className="max-w-[1320px] mx-auto">
          <div className="font-accent text-xs tracking-[.2em] text-mint mb-4">PRODUCTS</div>
          <h1 className="font-black tracking-[-.02em] leading-[1.02] mb-4 max-w-[900px] text-[clamp(34px,5vw,64px)]">
            Hardware, plumbing, electrical &amp; paint products in Bhaktapur
          </h1>
          <p className="text-white/72 max-w-[680px] text-[17px] leading-relaxed">
            Browse products you can order online, or visit our store at{" "}
            {BUSINESS.addressLine.replace(", Nepal", "")}, where we keep 12,000+ items. Call{" "}
            <a href={`tel:${BUSINESS.telephone}`} className="text-mint font-semibold">
              {BUSINESS.telephoneDisplay}
            </a>{" "}
            to check stock or prices before you visit.
          </p>
        </div>
      </section>
      <ProductShowcase products={products} heading="Shop by category" />
    </>
  );
}
