import type { Metadata } from "next";
import Link from "next/link";
import PageHero from "@/components/PageHero";
import { BUSINESS, HOURS, pageMetadata, SITE_NAME } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  title: "How to Order Hardware & Delivery",
  description:
    "Order hardware from Maa Kali Hardware, Bhaktapur: visit the store, or call or send a message to check stock, get a quote and arrange delivery.",
  path: "/how-to-order",
});

const steps = [
  {
    title: "Visit the store",
    body: (
      <>
        Come to {SITE_NAME} at {BUSINESS.addressLine}. We keep 12,000+ items in store and our
        staff can help you pick the right material. Hours: {HOURS.lines.join("; ")}.
      </>
    ),
  },
  {
    title: "Call to check stock and prices",
    body: (
      <>
        Call{" "}
        <a href={`tel:${BUSINESS.telephone}`} className="text-forest font-semibold">
          {BUSINESS.telephoneDisplay}
        </a>{" "}
        (store) or{" "}
        <a href={`tel:${BUSINESS.mobile}`} className="text-forest font-semibold">
          {BUSINESS.mobileDisplay}
        </a>{" "}
        (mobile). Most of our range is not listed online, so calling is the quickest way to
        check a specific size or brand and arrange pickup or delivery.
      </>
    ),
  },
  {
    title: "Choose online, then message us",
    body: (
      <>
        Browse our{" "}
        <Link href="/product" className="text-forest font-semibold underline">
          products
        </Link>{" "}
        and send us the list through the{" "}
        <Link href="/contact" className="text-forest font-semibold underline">
          contact form
        </Link>{" "}
        or by phone. We will confirm the price, stock and how to pay, and arrange pickup or
        delivery. Online payment on the website is not available yet.
      </>
    ),
  },
  {
    title: "Bulk and project orders",
    body: (
      <>
        Building or renovating? Tell us what you need and we will send a clear, itemised quote
        for materials (and labour, if you want our team to do the work), usually the same day.{" "}
        <Link href="/contact" className="text-forest font-semibold underline">
          Request a quote
        </Link>
        .
      </>
    ),
  },
];

export default function HowToOrderPage() {
  return (
    <>
      <PageHero eyebrow="ORDERING" title="How to order hardware from Maa Kali Hardware">
        Shop in person or order by phone or message. Either way, you get the same genuine
        products and advice from our Bhaktapur store.
      </PageHero>

      <section className="bg-offwhite px-[6vw] py-20">
        <div className="max-w-[900px] mx-auto">
          <ol className="space-y-6">
            {steps.map((s, i) => (
              <li key={s.title} className="bg-white border border-border-light p-7 flex gap-5">
                <span className="text-forest font-black text-[28px] leading-none w-10 shrink-0">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <div>
                  <h2 className="text-[20px] font-extrabold mb-2">{s.title}</h2>
                  <p className="text-body-muted leading-relaxed">{s.body}</p>
                </div>
              </li>
            ))}
          </ol>

          <div className="mt-12 bg-white border border-border-light p-7">
            <h2 className="text-[20px] font-extrabold mb-2">Delivery</h2>
            <p className="text-body-muted leading-relaxed">
              Delivery is free inside the Kathmandu Ring Road. For other parts of the Kathmandu
              Valley, call us to arrange delivery before you order.
            </p>
          </div>
        </div>
      </section>
    </>
  );
}
