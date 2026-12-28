import type { NextConfig } from "next";
import { writeLlms, writeSitemap } from "./scripts/sitemap";

// Writes public/sitemap.xml and public/llms.txt when LIVE is true and removes them while the site is closed.
writeSitemap();
writeLlms();

const nextConfig: NextConfig = {
  output: "export",
  trailingSlash: true,
  images: { unoptimized: true },
  // the styles travel inside the page, so the first paint does not wait for a second request
  experimental: { inlineCss: true },
  // Next adds helpers for browsers older than the ones it supports itself (Chrome 111, Safari 16.4).
  // Every browser the site works in already has them, so they are left out.
  turbopack: { resolveAlias: { "../build/polyfills/polyfill-module": "./src/lib/empty.ts" } },
};

export default nextConfig;
