"use client";
import { usePathname } from "next/navigation";
import Link from "next/link";
import {
  Facebook,
  Instagram,
  Youtube,
  MapPin,
  Phone,
  Mail,
  Clock,
} from "react-feather";
import { BUSINESS, HOURS } from "@/lib/seo";

// Footer categories link to the matching filtered product list.
const productLinks = [
  { label: "Plumbing Supplies", category: "Plumbing" },
  { label: "Electrical Items", category: "Electrical" },
  { label: "Paints", category: "Painting" },
  { label: "Tiles & Marble", category: "tiles & marbles" },
  { label: "Door & Cabinet Hardware", category: "Carpentry" },
];

const quickLinks = [
  { label: "Home", href: "/" },
  { label: "Products", href: "/product" },
  { label: "Services", href: "/services" },
  { label: "Blog", href: "/blog" },
  { label: "About Us", href: "/about" },
  { label: "Contact", href: "/contact" },
  { label: "How to Order", href: "/how-to-order" },
];

const Footer = () => {
  const pathname = usePathname();
  return (
    <footer
      className={`bg-ink text-white pt-20 pb-9 px-[6vw] ${
        pathname?.startsWith("/admin") ? "hidden" : ""
      }`}
    >
      <div className="max-w-[1320px] mx-auto">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12 pb-12 border-b border-white/10">
          <div className="space-y-5">
            <div className="flex items-center gap-3">
              <span className="w-[34px] h-[34px] bg-mint flex items-center justify-center text-ink font-black text-lg [clip-path:polygon(0_0,100%_0,100%_72%,72%_100%,0_100%)]">
                M
              </span>
              <span className="font-extrabold text-[17px]">MAA KALI HARDWARE</span>
            </div>
            <p className="text-white/60 text-[14.5px] leading-relaxed max-w-[330px]">
              Maa Kali Hardware (National Home Decor): a family-run hardware &amp;
              home-solutions store in Bhaktapur since 1998.
            </p>
            <div className="flex gap-2.5">
              <a
                href="https://www.facebook.com/groups/1658842604386500"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Facebook"
                className="border border-white/20 hover:border-mint hover:text-mint p-2.5 transition-colors"
              >
                <Facebook className="h-4 w-4" />
              </a>
              <a
                href="https://www.instagram.com/nationalhomedecor637/"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Instagram"
                className="border border-white/20 hover:border-mint hover:text-mint p-2.5 transition-colors"
              >
                <Instagram className="h-4 w-4" />
              </a>
              <a
                href="https://www.youtube.com/@MaaXNational"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="YouTube"
                className="border border-white/20 hover:border-mint hover:text-mint p-2.5 transition-colors"
              >
                <Youtube className="h-4 w-4" />
              </a>
            </div>
          </div>

          <div>
            <h4 className="font-accent text-[11px] tracking-[.16em] text-white/50 mb-4">
              QUICK LINKS
            </h4>
            <ul className="space-y-3 text-[14.5px]">
              {quickLinks.map((l) => (
                <li key={l.href}>
                  <Link href={l.href} className="text-white/78 hover:text-mint transition-colors">
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h4 className="font-accent text-[11px] tracking-[.16em] text-white/50 mb-4">
              PRODUCTS
            </h4>
            <ul className="space-y-3 text-[14.5px]">
              {productLinks.map((l) => (
                <li key={l.label}>
                  <Link
                    href={`/product?category=${encodeURIComponent(l.category)}`}
                    className="text-white/78 hover:text-mint transition-colors"
                  >
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h4 className="font-accent text-[11px] tracking-[.16em] text-white/50 mb-4">
              CONTACT
            </h4>
            <ul className="space-y-3 text-[14.5px]">
              <li className="flex items-start gap-3">
                <MapPin className="h-4 w-4 text-mint mt-0.5 shrink-0" />
                <a
                  href={BUSINESS.mapUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-white/78 hover:text-mint"
                >
                  {BUSINESS.addressLine}
                </a>
              </li>
              <li className="flex items-start gap-3">
                <Phone className="h-4 w-4 text-mint mt-0.5 shrink-0" />
                <span className="text-white/78">
                  <a href={`tel:${BUSINESS.telephone}`} className="hover:text-mint">
                    {BUSINESS.telephoneDisplay}
                  </a>{" "}
                  (Store)
                  <br />
                  <a href={`tel:${BUSINESS.mobile}`} className="hover:text-mint">
                    {BUSINESS.mobileDisplay}
                  </a>{" "}
                  (Mobile)
                </span>
              </li>
              <li className="flex items-start gap-3">
                <Mail className="h-4 w-4 text-mint mt-0.5 shrink-0" />
                <a href={`mailto:${BUSINESS.email}`} className="text-white/78 hover:text-mint">
                  {BUSINESS.email}
                </a>
              </li>
              <li className="flex items-start gap-3">
                <Clock className="h-4 w-4 text-mint mt-0.5 shrink-0" />
                <span className="text-white/78">
                  {HOURS.lines.map((line, i) => (
                    <span key={line}>
                      {i > 0 && <br />}
                      {line}
                    </span>
                  ))}
                </span>
              </li>
            </ul>
          </div>
        </div>

        <div className="flex flex-col md:flex-row items-center justify-between gap-5 pt-6 text-[13px] text-white/50">
          <p>
            © {new Date().getFullYear()} Maa Kali Hardware (National Home Decor), Radhe Radhe,
            Bhaktapur. All rights reserved.
          </p>
          <div className="flex gap-6">
            <Link href="/privacy-policy" className="hover:text-mint">
              Privacy Policy
            </Link>
            <Link href="/terms" className="hover:text-mint">
              Terms of Service
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
