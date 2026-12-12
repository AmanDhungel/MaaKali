// Content decisions from the December 2026 SEO audit, applied in code so the
// database records stay untouched (and every decision is reversible).

/**
 * Blog posts merged into a stronger page. Requests for these posts (by old ID
 * URL or by slug) permanently redirect to the target, and they drop out of
 * the blog list and the sitemap. Target is either "post:<id>" or a site path.
 */
export const POST_REDIRECTS: Record<string, string> = {
  // "Hardware Shop" and "Why Shopping Local … Radhe Radhe" compete with
  // "Hardware Near Me" for the same store keyword.
  "6ab09c2999565e44a33599f0": "post:6a87f2e2f7183205aafb3066",
  "683bddb817543e8613cfa6b9": "post:6a87f2e2f7183205aafb3066",
  // "Ma Kali Hardware located in Radhe Radhe": its content now lives on /about.
  "684283727e91ca9cdce38f0e": "/about",
  // "Online Hardware Shopping Nepal" became the How to order page.
  "683fbb551f93e4385c0cd770": "/how-to-order",
  // 49-word duplicate of "Top 10 Must-Have Hardware Tools…".
  "683bdcd717543e8613cfa6b6": "post:6833f3152255e1fae23ef840",
  // Posts of 59–65 words, folded into the matching service pages.
  "6833fe4a2255e1fae23ef859": "/services/plumbing-solutions",
  "683fb97ae2b5794ce0a802c4": "/services/plumbing-solutions",
  "683bdee117543e8613cfa6bb": "/services/professional-painting",
};

/** Posts kept online but out of Google (festival greetings belong on social). */
export const NOINDEX_POST_IDS = new Set<string>([
  "6a9a22197c3ccd4d5f14ec97", // श्री कृष्ण जन्माष्टमीको हार्दिक शुभकामना
]);

/**
 * Related links shown at the end of a post, so each guide passes visitors on
 * to the pages that turn readers into customers.
 */
export const RELATED_LINKS: Record<string, { href: string; label: string }[]> = {
  // What to do when there is leakage at night
  "68315007fd38d330a1214449": [
    { href: "/services/plumbing-solutions", label: "Plumbing repair & installation" },
    { href: "/services/waterproofing", label: "Waterproofing & leak fixing" },
  ],
  // Geyser price in Nepal
  "69f804092a0a16c2509d7f02": [
    { href: "/services/plumbing-solutions", label: "Geyser & plumbing installation" },
    { href: "/services/electrical-work", label: "Electrical wiring for geysers" },
  ],
  // Top 10 Must-Have Hardware Tools
  "6833f3152255e1fae23ef840": [
    { href: "/product", label: "Shop tools & hardware" },
    { href: "/services/repairing", label: "Home repair service" },
  ],
  // Best Hardware Store in Kathmandu — Your Complete Guide
  "6a87f268185a8f0089695ab6": [
    { href: "/how-to-order", label: "How to order & delivery" },
    { href: "/about", label: "About Maa Kali Hardware" },
  ],
  // Hardware for Bhaktapur Homes: Newari Houses vs New RCC Builds
  "6a928c726c3a59ce77374384": [
    { href: "/services/renovation", label: "Renovating an older house" },
    { href: "/services/repairing", label: "Repairs to walls, doors and fittings" },
  ],
  // How to Tell Genuine Hardware From Fakes
  "6a939bc7ef929f66f67cd846": [
    { href: "/product", label: "Browse genuine products" },
    { href: "/services/electrical-work", label: "Safe electrical installation" },
  ],
  // Hardware Spares Every Nepali Home Should Keep
  "6a929e7512ceeb6902ede080": [
    { href: "/services/repairing", label: "Home repair service" },
    { href: "/services/plumbing-solutions", label: "Plumbing repairs" },
  ],
  // Pipes and Fittings 101
  "6a9a213b7c3ccd4d5f14ec93": [
    { href: "/services/plumbing-solutions", label: "Plumbing installation & repair" },
    { href: "/services/waterproofing", label: "Bathroom & roof waterproofing" },
  ],
  // Interior Design Ideas for Small and Large Homes in Nepal
  "6a9e2daf215edfc18137a8f4": [
    { href: "/services/interior-designing", label: "Interior design service" },
    { href: "/services/modular-kitchen", label: "Modular kitchens" },
  ],
  // Hardware Near Me
  "6a87f2e2f7183205aafb3066": [
    { href: "/contact", label: "Directions, phone & opening hours" },
    { href: "/about", label: "About our Bhaktapur store" },
  ],
};

export const DEFAULT_RELATED_LINKS = [
  { href: "/product", label: "Shop hardware, plumbing & electrical products" },
  { href: "/services", label: "Home construction & repair services" },
];
