import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "haoqi.design",
      },
      {
        protocol: "https",
        hostname: "mysite2026-blog-cyn6.vercel.app",
      },
    ],
  },
};

export default nextConfig;
