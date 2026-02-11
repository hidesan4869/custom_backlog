import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // サーバーアクションの設定
  experimental: {
    serverActions: {
      bodySizeLimit: "2mb",
    },
  },
};

export default nextConfig;
