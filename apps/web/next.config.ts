import { config } from "dotenv";
import type { NextConfig } from "next";

config({ path: "../../.env" });
config();

const apiProxyTarget = (
  process.env.API_PROXY_TARGET ||
  process.env.API_URL ||
  ""
)
  .trim()
  .replace(/\/$/, "");

const nextConfig: NextConfig = {
  reactCompiler: true,
  devIndicators: false,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
  async rewrites() {
    if (!apiProxyTarget) return [];
    return [
      {
        source: "/api/v1/:path*",
        destination: `${apiProxyTarget}/api/v1/:path*`,
      },
    ];
  },
};

export default nextConfig;
