import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
  // English pages have short addresses ("/design/RG-1045"); they are served
  // by the /en pages. Gujarati pages are at "/gu/...".
  async rewrites() {
    return {
      beforeFiles: [
        { source: "/", destination: "/en" },
        { source: "/offers", destination: "/en/offers" },
        { source: "/popular", destination: "/en/popular" },
        { source: "/search", destination: "/en/search" },
        { source: "/category/:slug", destination: "/en/category/:slug" },
        { source: "/range/:range", destination: "/en/range/:range" },
        { source: "/design/:code", destination: "/en/design/:code" },
      ],
      afterFiles: [],
      fallback: [],
    };
  },
  images: {
    // Photos are already shrunk to WebP before upload, so skip Vercel's
    // image optimizer (it has a monthly limit on the free plan).
    unoptimized: true,
  },
};

export default nextConfig;
