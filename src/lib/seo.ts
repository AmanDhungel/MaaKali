import type { Metadata } from "next";

export const SITE_URL = "https://nationalhomedecor.com.np";
export const SITE_NAME = "Maa Kali Hardware";

// 1200×630 crop of the real storefront photo (public/store.png). Every page
// falls back to it so WhatsApp, Facebook and Viber always show a picture.
export const DEFAULT_OG_IMAGE = {
  url: "/og-default.jpg",
  width: 1200,
  height: 630,
  alt: "Maa Kali Hardware storefront at Radhe Radhe, Bhaktapur",
};

// One business identity (name, address, phone) used everywhere: page copy,
// schema, footer. It must match the Google Business Profile exactly.
// "National Home Decor" is the domain / Instagram name, so it is declared as
// an alternate name rather than a second business.
export const BUSINESS = {
  legalName: "Maa Kali Hardware & Home Solutions",
  alternateName: ["National Home Decor", "Maa Kali Hardware & Home Solutions"],
  foundingDate: "1998",
  telephone: "+977-9851081637",
  telephoneDisplay: "+977 985-1081637",
  mobile: "+977-9841227822",
  mobileDisplay: "+977 984-1227822",
  // No mailbox exists on nationalhomedecor.com.np yet (no MX record), so the
  // working Gmail address stays until a domain mailbox is set up.
  email: "binaydhungel@gmail.com",
  // The store's PAN / VAT registration number, printed on bills. Fill it in
  // (required on VAT bills); bills leave it out while empty.
  pan: "",
  streetAddress: "Radhe Radhe, Gankhu",
  addressLocality: "Bhaktapur",
  addressRegion: "Bagmati Province",
  addressCountry: "NP",
  addressLine: "Radhe Radhe, Gankhu, Bhaktapur, Nepal",
  geo: { latitude: 27.68163, longitude: 85.3973336 },
  // Google Maps listing (Google Business Profile) for the store.
  mapUrl: "https://maps.app.goo.gl/P2vyKJctPfcETxL96",
  areaServed: ["Bhaktapur", "Kathmandu", "Lalitpur", "Kathmandu Valley"],
  sameAs: [
    "https://maps.app.goo.gl/P2vyKJctPfcETxL96",
    "https://www.facebook.com/groups/1658842604386500",
    "https://www.instagram.com/nationalhomedecor637/",
    "https://www.youtube.com/@MaaXNational",
  ],
};

// Opening hours, as shown in the footer. Winter timing applies Sun–Fri only.
// ASSUMPTION to confirm with the owner: winter timing runs 1 Nov – 31 Jan.
// Change WINTER_START / WINTER_END here and the schema follows.
export const HOURS = {
  weekdays: ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday"],
  summer: { opens: "07:00", closes: "19:00" },
  winter: { opens: "08:00", closes: "17:00" },
  saturday: { opens: "07:00", closes: "15:00" },
  lines: [
    "Sun–Fri: 7 AM – 7 PM (summer)",
    "Sun–Fri: 8 AM – 5 PM (winter)",
    "Saturday: 7 AM – 3 PM",
  ],
};
const WINTER_START = { month: 11, day: 1 };
const WINTER_END = { month: 1, day: 31 };

function isoDate(d: Date) {
  return d.toISOString().slice(0, 10);
}

/**
 * Seasonal OpeningHoursSpecification entries (validFrom / validThrough) for
 * the current season and the next few, so the schema matches the footer's
 * summer and winter timings instead of claiming summer hours all year.
 */
export function openingHoursSpecification(now = new Date()) {
  const specs: Record<string, unknown>[] = [];
  const today = isoDate(now);
  const year = now.getUTCFullYear();
  for (const y of [year - 1, year, year + 1]) {
    const winterFrom = new Date(Date.UTC(y, WINTER_START.month - 1, WINTER_START.day));
    const winterTo = new Date(Date.UTC(y + 1, WINTER_END.month - 1, WINTER_END.day));
    const summerFrom = new Date(Date.UTC(y, WINTER_END.month - 1, WINTER_END.day + 1));
    const summerTo = new Date(Date.UTC(y, WINTER_START.month - 1, WINTER_START.day - 1));
    for (const [hours, from, to] of [
      [HOURS.summer, summerFrom, summerTo],
      [HOURS.winter, winterFrom, winterTo],
    ] as const) {
      if (isoDate(to) < today) continue;
      specs.push({
        "@type": "OpeningHoursSpecification",
        dayOfWeek: HOURS.weekdays,
        opens: hours.opens,
        closes: hours.closes,
        validFrom: isoDate(from),
        validThrough: isoDate(to),
      });
    }
  }
  specs.push({
    "@type": "OpeningHoursSpecification",
    dayOfWeek: ["Saturday"],
    opens: HOURS.saturday.opens,
    closes: HOURS.saturday.closes,
  });
  return specs;
}

/** Cloudinary and other uploads were saved as http:// — serve them as https. */
export function secureUrl(url?: string | null): string {
  if (!url) return "";
  return url.replace(/^http:\/\//i, "https://");
}

/** Trim to Google's display length, cutting at a word boundary. */
export function clampDescription(text: string, max = 155): string {
  const clean = text.replace(/\s+/g, " ").trim();
  if (clean.length <= max) return clean;
  const cut = clean.slice(0, max - 1);
  const lastSpace = cut.lastIndexOf(" ");
  return `${cut.slice(0, lastSpace > 80 ? lastSpace : cut.length).replace(/[\s,;:–—-]+$/, "")}…`;
}

interface PageMetadataInput {
  /** Page title. The root layout appends " | Maa Kali Hardware" unless absolute. */
  title: string;
  absoluteTitle?: boolean;
  description: string;
  /** Path of the page, used for the canonical and og:url. */
  path: string;
  /** Share images; the storefront default is used when none are given. */
  images?: (string | null | undefined)[];
  openGraph?: Partial<NonNullable<Metadata["openGraph"]>>;
  noindex?: boolean;
}

/**
 * Complete metadata for a page. Next.js replaces the whole openGraph object
 * when a page sets one, so building it here guarantees every page carries
 * og:image, og:type, og:site_name and a matching Twitter card.
 */
export function pageMetadata({
  title,
  absoluteTitle = false,
  description,
  path,
  images,
  openGraph,
  noindex = false,
}: PageMetadataInput): Metadata {
  const desc = clampDescription(description);
  const fullTitle = absoluteTitle ? title : `${title} | ${SITE_NAME}`;
  const pageImages = (images ?? []).filter(Boolean).map((u) => secureUrl(u));
  const ogImages = pageImages.length ? pageImages.map((url) => ({ url })) : [DEFAULT_OG_IMAGE];

  return {
    title: absoluteTitle ? { absolute: title } : title,
    description: desc,
    alternates: { canonical: path },
    openGraph: {
      type: "website",
      siteName: SITE_NAME,
      locale: "en_NP",
      url: path,
      title: fullTitle,
      description: desc,
      images: ogImages,
      ...openGraph,
    } as Metadata["openGraph"],
    twitter: {
      card: "summary_large_image",
      title: fullTitle,
      description: desc,
      images: ogImages.map((i) => i.url),
    },
    ...(noindex ? { robots: { index: false, follow: true } } : {}),
  };
}
