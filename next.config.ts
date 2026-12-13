import type { NextConfig } from "next";

const isDev = process.env.NODE_ENV !== "production";
// Cloudinary account that hosts all images (see src/lib/cloudinary.ts).
const cloudName = process.env.CLOUDINARY_CLOUD_NAME || "dqudpdx0s";

// Content Security Policy: only this site, our Cloudinary images, the
// Google Maps embed on /contact and the eSewa payment form are allowed.
// 'unsafe-inline' is needed for Next.js's inline bootstrap and JSON-LD
// scripts on statically generated pages; external scripts are still blocked.
const csp = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline'${isDev ? " 'unsafe-eval'" : ""}`,
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob: https://res.cloudinary.com",
  "font-src 'self' data:",
  `connect-src 'self'${isDev ? " ws:" : ""}`,
  "frame-src https://www.google.com https://maps.google.com",
  "form-action 'self' https://rc-epay.esewa.com.np https://epay.esewa.com.np",
  "frame-ancestors 'none'",
  "base-uri 'self'",
  "object-src 'none'",
  ...(isDev ? [] : ["upgrade-insecure-requests"]),
].join("; ");

const securityHeaders = [
  { key: "Content-Security-Policy", value: csp },
  { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains; preload" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), payment=(), usb=()" },
  { key: "Cross-Origin-Opener-Policy", value: "same-origin" },
];

const nextConfig: NextConfig = {
  poweredByHeader: false,
  eslint: {
    ignoreDuringBuilds: true,
  },
  async headers() {
    return [
      { source: "/:path*", headers: securityHeaders },
      // Admin pages and API responses must never be cached by browsers or proxies.
      {
        source: "/admin/:path*",
        headers: [
          { key: "Cache-Control", value: "no-store" },
          { key: "X-Robots-Tag", value: "noindex, nofollow" },
        ],
      },
      { source: "/api/:path*", headers: [{ key: "Cache-Control", value: "no-store" }] },
    ];
  },
  // www.nationalhomedecor.com.np currently serves a full duplicate of the
  // site. Send it permanently to the canonical bare domain so Google only
  // indexes one version and link equity is not split between the two.
  async redirects() {
    return [
      {
        source: "/:path*",
        has: [{ type: "host", value: "www.nationalhomedecor.com.np" }],
        destination: "https://nationalhomedecor.com.np/:path*",
        permanent: true,
      },
    ];
  },
  images: {
    // Only our own Cloudinary account, over https, can go through the
    // image optimizer, so it can't be used to proxy other people's images.
    remotePatterns: [
      {
        protocol: "https",
        hostname: "res.cloudinary.com",
        port: "",
        pathname: `/${cloudName}/**`,
      },
    ],
  },
};

export default nextConfig;
