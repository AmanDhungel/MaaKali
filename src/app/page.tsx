import type { Metadata } from "next";
import HeroSection from "../sections/Hero";
import ServicesTeaser from "../sections/ServicesTeaser";
import ProductShowcase from "../components/Product";
import AboutUsSection from "../sections/AboutUs";
import ContactUsSection from "../sections/Contact";
import { pageMetadata } from "@/lib/seo";
import { getListedProducts } from "@/lib/content";

// Rebuild at most hourly (admin edits also refresh it immediately), so the
// featured products are in the server HTML with real links.
export const revalidate = 3600;

export const metadata: Metadata = pageMetadata({
  // The root layout's title template does not apply to the root page itself.
  title: "Maa Kali Hardware | Hardware Store in Bhaktapur & Kathmandu Valley",
  absoluteTitle: true,
  description:
    "Family-run hardware store at Radhe Radhe, Bhaktapur since 1998: 12,000+ items in store, plus plumbers, electricians and home construction teams.",
  path: "/",
});

export default async function Home() {
  const products = await getListedProducts();
  return (
    <>
      <HeroSection />
      <AboutUsSection />
      <ServicesTeaser />
      <ProductShowcase products={products.slice(0, 8)} />
      <ContactUsSection />
    </>
  );
}
