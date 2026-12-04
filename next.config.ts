import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    unoptimized: true,
  },
  serverExternalPackages: ["googleapis", "@libsql/client"],
};

export default nextConfig;
