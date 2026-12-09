import type { Metadata } from "next";
import PageHero from "@/components/PageHero";
import { BUSINESS, pageMetadata, SITE_NAME } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  title: "Privacy Policy",
  description:
    "How Maa Kali Hardware handles the information you share through nationalhomedecor.com.np, including contact messages and eSewa payments.",
  path: "/privacy-policy",
});

const LAST_UPDATED = "9 December 2026";

export default function PrivacyPolicyPage() {
  return (
    <>
      <PageHero eyebrow="LEGAL" title="Privacy Policy">
        Last updated: {LAST_UPDATED}
      </PageHero>
      <section className="bg-white px-[6vw] py-16">
        <div className="max-w-[820px] mx-auto prose">
          <p>
            This policy explains what information {SITE_NAME} (National Home Decor),{" "}
            {BUSINESS.addressLine}, collects through this website and how we use it.
          </p>

          <h2>Information you give us</h2>
          <p>
            When you use the contact form we receive your name, phone number, email address and
            message. We use them only to reply to you, prepare quotes and arrange orders or
            services you ask for.
          </p>

          <h2>Payments</h2>
          <p>
            Online payments are processed by eSewa. You enter your payment details on eSewa, not
            on this website, so we never see or store your eSewa login or card details. We
            receive the payment amount and a transaction reference.
          </p>

          <h2>Cookies and storage</h2>
          <p>
            Your cart is kept in your browser while you shop. Cookies are used only to keep our
            staff signed in to the site&apos;s admin area. We do not use advertising or
            tracking cookies. The map on our contact page is provided by Google Maps, which may
            set its own cookies under Google&apos;s privacy policy.
          </p>

          <h2>Sharing</h2>
          <p>
            We do not sell or rent your information. It is shared only with the services that
            run this website (hosting, image storage and the database) and with eSewa when you
            pay, or when the law requires it.
          </p>

          <h2>Keeping and deleting your information</h2>
          <p>
            We keep contact messages for as long as we need them to deal with your enquiry. To
            see, correct or delete the information we hold about you, email{" "}
            <a href={`mailto:${BUSINESS.email}`}>{BUSINESS.email}</a> or call{" "}
            <a href={`tel:${BUSINESS.telephone}`}>{BUSINESS.telephoneDisplay}</a>.
          </p>

          <h2>Changes</h2>
          <p>
            If we change this policy we will update it on this page and change the date above.
          </p>
        </div>
      </section>
    </>
  );
}
