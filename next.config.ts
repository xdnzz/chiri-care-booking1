import type { NextConfig } from "next";
import brandsFile from "./src/data/brands.json";

const nextConfig: NextConfig = {
  async redirects() {
    const destination = `/${brandsFile.brands[0]?.id ?? "maple"}`;
    return [{ source: "/", destination, permanent: false }];
  },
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
};

export default nextConfig;
