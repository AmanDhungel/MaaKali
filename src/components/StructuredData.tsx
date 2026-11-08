import { BUSINESS, SITE_NAME, SITE_URL } from "@/lib/seo";
import { services } from "@/data/services";

// Site-wide entity graph. Other pages (products, services, articles) point
// back to these entities by @id instead of re-declaring the business, so
// Google and AI answer engines see one consistent business entity.
export const BUSINESS_ID = `${SITE_URL}/#business`;
export const WEBSITE_ID = `${SITE_URL}/#website`;

export default function StructuredData() {
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "HardwareStore",
        "@id": BUSINESS_ID,
        name: SITE_NAME,
        alternateName: BUSINESS.alternateName,
        legalName: BUSINESS.legalName,
        description:
          "Family-run hardware store in Bhaktapur, Nepal, serving the Kathmandu Valley since 1998 with 12,000+ genuine hardware, plumbing, electrical, paint, tile and construction products, plus in-house construction, plumbing, electrical and home-improvement services.",
        foundingDate: BUSINESS.foundingDate,
        url: SITE_URL,
        logo: `${SITE_URL}/dh.png`,
        image: [`${SITE_URL}/hardware1.webp`, `${SITE_URL}/storeupfront.png`],
        telephone: BUSINESS.telephone,
        email: BUSINESS.email,
        priceRange: "₨₨",
        currenciesAccepted: "NPR",
        address: {
          "@type": "PostalAddress",
          streetAddress: BUSINESS.streetAddress,
          addressLocality: BUSINESS.addressLocality,
          addressRegion: BUSINESS.addressRegion,
          addressCountry: BUSINESS.addressCountry,
        },
        areaServed: BUSINESS.areaServed.map((name) => ({
          "@type": "Place",
          name,
        })),
        contactPoint: {
          "@type": "ContactPoint",
          telephone: BUSINESS.telephone,
          email: BUSINESS.email,
          contactType: "customer service",
          areaServed: "NP",
          availableLanguage: ["en", "ne"],
        },
        openingHoursSpecification: [
          {
            "@type": "OpeningHoursSpecification",
            dayOfWeek: ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday"],
            opens: "07:00",
            closes: "19:00",
          },
          {
            "@type": "OpeningHoursSpecification",
            dayOfWeek: ["Saturday"],
            opens: "07:00",
            closes: "15:00",
          },
        ],
        hasOfferCatalog: {
          "@type": "OfferCatalog",
          name: "Home construction & improvement services",
          itemListElement: services.map((s) => ({
            "@type": "Offer",
            itemOffered: {
              "@type": "Service",
              name: s.name,
              url: `${SITE_URL}/services/${s.id}`,
            },
          })),
        },
        sameAs: BUSINESS.sameAs,
      },
      {
        "@type": "WebSite",
        "@id": WEBSITE_ID,
        url: SITE_URL,
        name: SITE_NAME,
        alternateName: BUSINESS.alternateName,
        publisher: { "@id": BUSINESS_ID },
        inLanguage: "en",
      },
    ],
  };

  return (
    <script
      type="application/ld+json"
      // eslint-disable-next-line react/no-danger
      dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
    />
  );
}
