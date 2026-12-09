import { BUSINESS, SITE_NAME, SITE_URL, openingHoursSpecification } from "@/lib/seo";
import { services } from "@/data/services";

// Site-wide entity graph. Other pages (products, services, articles) point
// back to these entities by @id instead of re-declaring the business, so
// Google and AI answer engines see one consistent business entity.
export const BUSINESS_ID = `${SITE_URL}/#business`;
export const WEBSITE_ID = `${SITE_URL}/#website`;

/** Short reference to the business, for author / publisher / seller fields. */
export const BUSINESS_REF = {
  "@type": "HardwareStore",
  "@id": BUSINESS_ID,
  name: SITE_NAME,
  url: SITE_URL,
  logo: `${SITE_URL}/dh.png`,
};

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
          "Family-run hardware store at Radhe Radhe, Bhaktapur, serving the Kathmandu Valley since 1998, with 12,000+ items in store: hardware, plumbing, electrical, paint, tiles and building materials, plus its own construction and home-improvement teams.",
        foundingDate: BUSINESS.foundingDate,
        url: SITE_URL,
        logo: `${SITE_URL}/dh.png`,
        image: [`${SITE_URL}/store.png`, `${SITE_URL}/storeupfront.png`],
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
        geo: {
          "@type": "GeoCoordinates",
          latitude: BUSINESS.geo.latitude,
          longitude: BUSINESS.geo.longitude,
        },
        hasMap: BUSINESS.mapUrl,
        areaServed: BUSINESS.areaServed.map((name) => ({
          "@type": "Place",
          name,
        })),
        contactPoint: [
          {
            "@type": "ContactPoint",
            telephone: BUSINESS.telephone,
            email: BUSINESS.email,
            contactType: "customer service",
            areaServed: "NP",
            availableLanguage: ["en", "ne"],
          },
          {
            "@type": "ContactPoint",
            telephone: BUSINESS.mobile,
            contactType: "sales",
            areaServed: "NP",
            availableLanguage: ["en", "ne"],
          },
        ],
        openingHoursSpecification: openingHoursSpecification(),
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
