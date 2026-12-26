import type { NextConfig } from "next";
import { writeSitemap } from "./scripts/sitemap";

// Writes public/sitemap.xml when LIVE is true and removes it while the site is closed.
writeSitemap();

const nextConfig: NextConfig = {
  output: "export",
  trailingSlash: true,
  images: { unoptimized: true },
};

export default nextConfig;
