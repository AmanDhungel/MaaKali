import type { Metadata } from "next";
import HeroSection from "../sections/Hero";
import ServicesTeaser from "../sections/ServicesTeaser";
import ProductShowcase from "../components/Product";
import AboutUsSection from "../sections/AboutUs";
import ContactUsSection from "../sections/Contact";
import { buildKeywords, CORE_KEYWORDS } from "@/lib/seo";

export const metadata: Metadata = {
  // The root layout's title template does not apply to the root page itself,
  // so the brand name has to be written out here.
  title: {
    absolute:
      "Maa Kali Hardware | Hardware Store in Bhaktapur & Kathmandu Valley",
  },
  description:
    "Hardware store in Bhaktapur since 1998: 12,000+ genuine plumbing, electrical, paint & construction products, plus plumbers, electricians and home construction.",
  keywords: buildKeywords(CORE_KEYWORDS, [
    "hardware shop in Bhaktapur",
    "hardware store near me Bhaktapur",
    "plumber in Bhaktapur",
    "electrician in Bhaktapur",
    "construction company in Kathmandu Valley",
  ]),
  alternates: { canonical: "/" },
  openGraph: {
    title: "Best Hardware Store in Bhaktapur & Kathmandu Valley | Maa Kali Hardware",
    description:
      "12,000+ genuine hardware, plumbing, electrical and paint products, plus trusted plumber, electrician and construction services in Bhaktapur & the Kathmandu Valley.",
    url: "/",
  },
};

export default function Home() {
  return (
    <>
      <HeroSection />
      <AboutUsSection />
      <ServicesTeaser />
      <ProductShowcase />
      <ContactUsSection />
    </>
  );
}
