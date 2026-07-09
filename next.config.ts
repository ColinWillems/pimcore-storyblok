import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Allow images from the Pimcore CDN domain
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "prd-pimcore.niko.eu",
      },
    ],
  },
};

export default nextConfig;
