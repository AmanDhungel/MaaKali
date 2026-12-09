import type { Metadata } from "next";
import Link from "next/link";
import PageHero from "@/components/PageHero";
import { BUSINESS, pageMetadata, SITE_NAME } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  title: "Terms of Service",
  description:
    "Terms for using nationalhomedecor.com.np and ordering products or services from Maa Kali Hardware, Radhe Radhe, Bhaktapur.",
  path: "/terms",
});

const LAST_UPDATED = "9 December 2026";

export default function TermsPage() {
  return (
    <>
      <PageHero eyebrow="LEGAL" title="Terms of Service">
        Last updated: {LAST_UPDATED}
      </PageHero>
      <section className="bg-white px-[6vw] py-16">
        <div className="max-w-[820px] mx-auto prose">
          <p>
            These terms apply when you use nationalhomedecor.com.np or order from {SITE_NAME}{" "}
            (National Home Decor), {BUSINESS.addressLine}. By using the site you agree to them.
          </p>

          <h2>Products and prices</h2>
          <p>
            We try to keep product details, prices and stock information on this site accurate,
            but they can change without notice. The price and availability we confirm when you
            order or visit the store are the ones that apply. Product photos are for guidance
            and the item you receive may differ slightly in appearance.
          </p>

          <h2>Orders and payment</h2>
          <p>
            Online payment is not available yet. Orders are placed in our store or by phone,
            and we confirm the price, stock and how to pay when you order. See{" "}
            <Link href="/how-to-order">how to order</Link>. We may decline or cancel an order,
            for example if an item is out of stock; if you have already paid, we will refund
            you.
          </p>

          <h2>Services and quotes</h2>
          <p>
            Construction, installation and repair work is quoted individually. The scope, price
            and schedule agreed in your quote apply to that job.
          </p>

          <h2>Returns, exchanges and warranties</h2>
          <p>
            Please ask us about returns, exchanges or the manufacturer&apos;s warranty for an
            item before you buy. Keep your bill, as we need it for any return, exchange or
            warranty claim.
          </p>

          <h2>Use of this website</h2>
          <p>
            You may not misuse the site, try to access its admin area without permission, or
            copy its content for commercial use without our consent.
          </p>

          <h2>Liability</h2>
          <p>
            To the extent the law allows, we are not responsible for indirect losses arising
            from use of this website. Nothing in these terms limits your rights under the laws
            of Nepal.
          </p>

          <h2>Contact</h2>
          <p>
            Questions about these terms: <a href={`mailto:${BUSINESS.email}`}>{BUSINESS.email}</a>{" "}
            or <a href={`tel:${BUSINESS.telephone}`}>{BUSINESS.telephoneDisplay}</a>.
          </p>
        </div>
      </section>
    </>
  );
}
