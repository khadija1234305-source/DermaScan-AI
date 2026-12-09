import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  serverExternalPackages: ["sharp"],
  outputFileTracingExcludes: {
    "/api/**": [
      "node_modules/@img/sharp-win32*/**",
      "node_modules/@img/sharp-darwin*/**",
    ],
  },
  images: {
    unoptimized: true,
  },
};

export default nextConfig;
