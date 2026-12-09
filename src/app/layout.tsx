import type { Metadata } from "next";
import { Geist, Geist_Mono, Archivo, Space_Mono } from "next/font/google";
import "./globals.css";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import StructuredData from "@/components/StructuredData";
import { ToastContainer } from "react-toastify";
import TanStackQuery from "@/context/TanStackQuery";
import {
  BUSINESS,
  DEFAULT_OG_IMAGE,
  SITE_NAME,
  SITE_URL,
} from "@/lib/seo";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const archivo = Archivo({
  variable: "--font-archivo",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800", "900"],
});

const spaceMono = Space_Mono({
  variable: "--font-space-mono",
  subsets: ["latin"],
  weight: ["400", "700"],
});

// Defaults for every page. Pages set their own canonical through
// pageMetadata(); there is deliberately no canonical here, so the 404 page
// does not inherit one pointing at the homepage.
const DEFAULT_TITLE = "Maa Kali Hardware | Hardware Store in Bhaktapur & Kathmandu Valley";
const DEFAULT_DESCRIPTION =
  "Family-run hardware store at Radhe Radhe, Bhaktapur since 1998: plumbing, electrical, paint, tiles and building materials, plus home construction services.";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: DEFAULT_TITLE,
    template: `%s | ${SITE_NAME}`,
  },
  description: DEFAULT_DESCRIPTION,
  applicationName: SITE_NAME,
  authors: [{ name: SITE_NAME, url: SITE_URL }],
  openGraph: {
    type: "website",
    locale: "en_NP",
    siteName: SITE_NAME,
    title: DEFAULT_TITLE,
    description: DEFAULT_DESCRIPTION,
    images: [DEFAULT_OG_IMAGE],
  },
  twitter: {
    card: "summary_large_image",
    title: DEFAULT_TITLE,
    description: DEFAULT_DESCRIPTION,
    images: [DEFAULT_OG_IMAGE.url],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
    },
  },
  verification: {
    google: "tPlILGAwGX1YB35OmXuWBvgiBiI6p-FZka76KGv7UBo",
  },
  other: {
    "geo.placename": BUSINESS.addressLocality,
    "geo.region": "NP",
    "geo.position": `${BUSINESS.geo.latitude};${BUSINESS.geo.longitude}`,
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <head>
        <StructuredData />
      </head>
      <body
        className={`${geistSans.variable} ${geistMono.variable} ${archivo.variable} ${spaceMono.variable} antialiased`}>
        <TanStackQuery>
          <Navbar />
          <div className="min-h-[80vh]">{children}</div>
          <ToastContainer />
          <Footer />
        </TanStackQuery>
      </body>
    </html>
  );
}
