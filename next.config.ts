import type { NextConfig } from "next";

const cloudflareBuild = process.env.VULE_BUILD_TARGET === "cloudflare";

const nextConfig: NextConfig = {
  /* config options here */
  // Keep production builds independent from a running local dev server.
  distDir: process.env.VULE_BUILD_DIR || ".next",
  // OpenNext does not fully support Cache Components yet. Render fresh SSR
  // responses on Workers; keep the reviewed Next.js behavior for local builds.
  ...(cloudflareBuild ? { output: "standalone" as const, images: { unoptimized: true } } : { cacheComponents: true, partialPrefetching: true }),
  experimental: {
    agentUpgrade: "security",
  },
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
