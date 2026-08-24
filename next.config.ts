import type { NextConfig } from "next";

const storyblokFrameAncestors = [
  "'self'",
  "https://app.storyblok.com",
  "https://plugin-sandbox.storyblok.com",
  "https://*.storyblok.com",
].join(" ");

const nextConfig: NextConfig = {
  // Allow images from the Pimcore CDN domain and any ngrok tunnel
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "prd-pimcore.niko.eu",
      },
      // ngrok free tier uses *.ngrok-free.app; paid uses *.ngrok.io / custom domains
      {
        protocol: "https",
        hostname: "*.ngrok-free.app",
      },
      {
        protocol: "https",
        hostname: "*.ngrok.io",
      },
    ],
  },
  // Allow the ngrok tunnel (and Storyblok sandbox) to request the Next.js
  // dev server. Without this, Next.js 15+ blocks cross-origin /_next assets.
  allowedDevOrigins: [
    "*.ngrok-free.app",
    "*.ngrok-free.dev",
    "*.ngrok.io",
    "plugin-sandbox.storyblok.com",
    "app.storyblok.com",
  ],
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          {
            key: "Content-Security-Policy",
            value: `frame-ancestors ${storyblokFrameAncestors}`,
          },
        ],
      },
    ];
  },
};

export default nextConfig;
