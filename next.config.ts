import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  serverExternalPackages: ["sharp", "onnxruntime-node"],
  outputFileTracingExcludes: {
    "/api/**": [
      "node_modules/onnxruntime-node/bin/napi-v6/win32/**",
      "node_modules/onnxruntime-node/bin/napi-v6/darwin/**",
      "node_modules/onnxruntime-node/bin/napi-v6/linux/arm64/**",
      "node_modules/@img/sharp-win32*/**",
      "node_modules/@img/sharp-darwin*/**",
    ],
  },
  images: {
    unoptimized: true,
  },
};

export default nextConfig;
