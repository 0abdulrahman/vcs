import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    qualities: [20, 50, 75, 100],
    remotePatterns: [
      {
        protocol: "https",
        hostname: "encrypted-tbn0.gstatic.com",
      },
    ],
  },
  /* config options here */
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
  experimental: {
    agentUpgrade: "security",
  },
  cacheComponents: true,
  partialPrefetching: true,
  cacheLife: {
    seconds: {
      // Override the default seconds cache life
      stale: 60,
      revalidate: 60,
      expire: 60,
    },
    "my-profile": {
      // Custom cache life
      stale: 60,
      revalidate: 60,
      expire: 60,
    },
  },
};

export default nextConfig;
