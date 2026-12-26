import { rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { LIVE, pages, site } from "../src/data/site";

/** The sitemap exists only when the site is open for Google. */
export function writeSitemap() {
  const file = join(process.cwd(), "public", "sitemap.xml");
  if (!LIVE) {
    rmSync(file, { force: true });
    return;
  }
  const urls = pages.map((p) => `  <url><loc>${site.url}${p}</loc></url>`).join("\n");
  writeFileSync(
    file,
    `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`,
  );
}
