import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  eslint: {
    ignoreDuringBuilds: true,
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
    domains: ["res.cloudinary.com"],
    remotePatterns: [
      {
        protocol: "https",
        hostname: "res.cloudinary.com",
        port: "",
        pathname: "/**",
      },
    ],
  },
};

export default nextConfig;
