import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactCompiler: true,
  env: {
    WHITNEY_API_BASE:
      process.env.WHITNEY_API_BASE ?? "https://api.collection.whitney.org",
  },
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "whitney.org",
      },
      {
        protocol: "https",
        hostname: "www.whitney.org",
      },
    ],
  },
};

export default nextConfig;
