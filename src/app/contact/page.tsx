import type { Metadata } from "next";
import Link from "next/link";
import PageHero from "@/components/PageHero";
import ContactUsSection from "@/sections/Contact";
import { BUSINESS, HOURS, pageMetadata, SITE_NAME, SITE_URL } from "@/lib/seo";
import { BUSINESS_ID } from "@/components/StructuredData";

export const metadata: Metadata = pageMetadata({
  title: "Contact Us: Directions, Phone & Opening Hours",
  description:
    "Visit Maa Kali Hardware at Radhe Radhe, Gankhu, Bhaktapur, call +977 985-1081637 or +977 984-1227822, or send us a message for a free quote.",
  path: "/contact",
});

const contactLd = {
  "@context": "https://schema.org",
  "@type": "ContactPage",
  url: `${SITE_URL}/contact`,
  name: `Contact ${SITE_NAME}`,
  mainEntity: { "@id": BUSINESS_ID },
};

const mapEmbed = `https://www.google.com/maps?q=${BUSINESS.geo.latitude},${BUSINESS.geo.longitude}&z=17&output=embed`;

export default function ContactPage() {
  return (
    <>
      <script
        type="application/ld+json"
        // eslint-disable-next-line react/no-danger
        dangerouslySetInnerHTML={{ __html: JSON.stringify(contactLd) }}
      />
      <PageHero eyebrow="CONTACT" title="Contact Maa Kali Hardware">
        Visit the store at {BUSINESS.addressLine}, call us, or send a message. We reply the
        same day during business hours.
      </PageHero>

      <section className="bg-white px-[6vw] py-16">
        <div className="max-w-[1100px] mx-auto grid grid-cols-1 lg:grid-cols-[1fr_1.2fr] gap-12 items-start">
          <div className="space-y-8">
            <div>
              <h2 className="text-[22px] font-black mb-2">Address</h2>
              <p className="text-body-muted leading-relaxed">
                {SITE_NAME} (National Home Decor)
                <br />
                {BUSINESS.addressLine}
              </p>
              <a
                href={BUSINESS.mapUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="text-forest font-semibold text-sm hover:underline mt-2 inline-block"
              >
                Get directions on Google Maps →
              </a>
            </div>
            <div>
              <h2 className="text-[22px] font-black mb-2">Phone</h2>
              <p className="text-body-muted leading-relaxed">
                Store:{" "}
                <a href={`tel:${BUSINESS.telephone}`} className="text-forest font-semibold">
                  {BUSINESS.telephoneDisplay}
                </a>
                <br />
                Mobile:{" "}
                <a href={`tel:${BUSINESS.mobile}`} className="text-forest font-semibold">
                  {BUSINESS.mobileDisplay}
                </a>
              </p>
            </div>
            <div>
              <h2 className="text-[22px] font-black mb-2">Email</h2>
              <a href={`mailto:${BUSINESS.email}`} className="text-forest font-semibold">
                {BUSINESS.email}
              </a>
            </div>
            <div>
              <h2 className="text-[22px] font-black mb-2">Opening hours</h2>
              <ul className="text-body-muted leading-relaxed">
                {HOURS.lines.map((l) => (
                  <li key={l}>{l}</li>
                ))}
              </ul>
            </div>
            <p className="text-body-muted text-[15px]">
              Placing an order or need delivery? See{" "}
              <Link href="/how-to-order" className="text-forest font-semibold underline">
                how to order
              </Link>
              .
            </p>
          </div>
          <div className="border border-border-light aspect-[4/3] w-full overflow-hidden">
            <iframe
              src={mapEmbed}
              title="Map showing Maa Kali Hardware at Radhe Radhe, Gankhu, Bhaktapur"
              className="w-full h-full border-0"
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
            />
          </div>
        </div>
      </section>

      <ContactUsSection />
    </>
  );
}
