import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Pin the file-tracing root to this project to stop Vercel's builder from
  // walking up into undefined paths during `Applying modifyConfig from Vercel`.
  outputFileTracingRoot: process.cwd(),
  experimental: {
    staleTimes: {
      dynamic: 60,
      static: 300,
    },
  },
};

export default nextConfig;
