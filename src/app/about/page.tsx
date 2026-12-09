import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import PageHero from "@/components/PageHero";
import { BUSINESS, HOURS, pageMetadata, SITE_NAME, SITE_URL } from "@/lib/seo";
import { BUSINESS_ID } from "@/components/StructuredData";
import { services } from "@/data/services";

export const metadata: Metadata = pageMetadata({
  title: "About Us: Family-Run Hardware Store in Bhaktapur Since 1998",
  description:
    "Maa Kali Hardware (National Home Decor) is a family-run hardware store at Radhe Radhe, Bhaktapur, serving homeowners and builders since 1998.",
  path: "/about",
  images: ["/og-default.jpg"],
});

const stock = [
  "Plumbing pipes, fittings, taps and sanitary ware",
  "Electrical wires, switches and fittings",
  "Paints and painting supplies",
  "Tiles and marble",
  "Cement, rods and other building materials",
  "Hand tools and power tools",
  "Door, window and cabinet hardware",
];

const aboutLd = {
  "@context": "https://schema.org",
  "@type": "AboutPage",
  url: `${SITE_URL}/about`,
  name: `About ${SITE_NAME}`,
  mainEntity: { "@id": BUSINESS_ID },
};

export default function AboutPage() {
  return (
    <>
      <script
        type="application/ld+json"
        // eslint-disable-next-line react/no-danger
        dangerouslySetInnerHTML={{ __html: JSON.stringify(aboutLd) }}
      />
      <PageHero eyebrow="ABOUT US" title="About Maa Kali Hardware (National Home Decor)">
        A family-run hardware and home-solutions store at {BUSINESS.addressLine}, serving
        homeowners, builders and contractors since {BUSINESS.foundingDate}.
      </PageHero>

      <section className="bg-offwhite px-[6vw] py-20">
        <div className="max-w-[1100px] mx-auto grid grid-cols-1 lg:grid-cols-2 gap-14 items-start">
          <div className="space-y-5 text-body-muted text-[16px] leading-[1.75]">
            <h2 className="text-ink text-[28px] font-black leading-tight">Our story</h2>
            <p>
              {SITE_NAME} opened in Bhaktapur in {BUSINESS.foundingDate}. Our signboard at Radhe
              Radhe reads <strong className="text-ink">माँ काली हार्डवेयर</strong>; online you
              will also find us as <strong className="text-ink">National Home Decor</strong>, the
              name of this website and our Instagram. Both are the same family-run store.
            </p>
            <p>
              We aim to be a one-stop shop for building and improving a home. Customers come to us
              for cement, rods, plumbing and electrical items, paints and tools, and for advice on
              which material suits their job and budget. Whether you are a contractor, a homeowner
              or doing it yourself, our team will help you choose what you actually need.
            </p>
            <p>
              Over the years we have added our own teams for construction, plumbing, electrical
              work, renovation and finishing, so we can supply the materials and do the work under
              one roof. See all of our{" "}
              <Link href="/services" className="text-forest font-semibold underline">
                home services
              </Link>
              .
            </p>
          </div>
          <div className="grid gap-4">
            <div className="relative aspect-[4/3] border border-border-light overflow-hidden">
              <Image
                src="/store.png"
                alt="Maa Kali Hardware storefront at Radhe Radhe, Bhaktapur"
                fill
                sizes="(min-width: 1024px) 540px, 100vw"
                className="object-cover"
              />
            </div>
            <div className="relative aspect-[4/3] border border-border-light overflow-hidden">
              <Image
                src="/storeupfront.png"
                alt="Taps, showers and door handles on display inside the store"
                fill
                sizes="(min-width: 1024px) 540px, 100vw"
                className="object-cover"
              />
            </div>
          </div>
        </div>
      </section>

      <section className="bg-white px-[6vw] py-20">
        <div className="max-w-[1100px] mx-auto grid grid-cols-1 lg:grid-cols-2 gap-14">
          <div>
            <h2 className="text-[28px] font-black leading-tight mb-5">What we stock</h2>
            <p className="text-body-muted leading-relaxed mb-5">
              Our Bhaktapur store carries 12,000+ items, including brands such as Maha Laxmi
              Paints, Hindware and Godrej:
            </p>
            <ul className="space-y-2.5 text-body-muted">
              {stock.map((s) => (
                <li key={s} className="flex gap-2.5">
                  <span className="text-forest font-black">✓</span>
                  {s}
                </li>
              ))}
            </ul>
            <p className="text-body-muted leading-relaxed mt-5">
              Only part of our range is listed{" "}
              <Link href="/product" className="text-forest font-semibold underline">
                online
              </Link>
              . Call us to check anything else.
            </p>
          </div>
          <div>
            <h2 className="text-[28px] font-black leading-tight mb-5">In numbers</h2>
            <dl className="grid grid-cols-2 gap-6 mb-10">
              {[
                ["1998", "Year we opened"],
                ["12,000+", "Items in store"],
                ["5,000+", "Homes served"],
                [String(services.length), "Home services"],
              ].map(([value, label]) => (
                <div key={label} className="border-t-2 border-forest pt-3">
                  <dt className="text-[13px] text-body-muted">{label}</dt>
                  <dd className="text-[30px] font-black">{value}</dd>
                </div>
              ))}
            </dl>
            <h2 className="text-[22px] font-black mb-3">Visit the store</h2>
            <p className="text-body-muted leading-relaxed">
              {BUSINESS.addressLine}
              <br />
              {HOURS.lines.map((l) => (
                <span key={l}>
                  {l}
                  <br />
                </span>
              ))}
              Phone:{" "}
              <a href={`tel:${BUSINESS.telephone}`} className="text-forest font-semibold">
                {BUSINESS.telephoneDisplay}
              </a>{" "}
              ·{" "}
              <a href={`tel:${BUSINESS.mobile}`} className="text-forest font-semibold">
                {BUSINESS.mobileDisplay}
              </a>
            </p>
            <div className="flex flex-wrap gap-3 mt-6">
              <a
                href={BUSINESS.mapUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="bg-ink hover:bg-forest text-white font-bold px-6 py-3 transition-colors"
              >
                Open in Google Maps →
              </a>
              <Link
                href="/contact"
                className="border border-ink/20 hover:border-forest font-bold px-6 py-3 transition-colors"
              >
                Contact us
              </Link>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
