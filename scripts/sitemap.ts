import { rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { products } from "../src/data/products";
import { services } from "../src/data/services";
import { contact, home, LIVE, pages, site } from "../src/data/site";
import { work } from "../src/data/work";
import { updated } from "../src/lib/updated";

/** The sitemap exists only when the site is open for Google. */
export function writeSitemap() {
  const file = join(process.cwd(), "public", "sitemap.xml");
  if (!LIVE) {
    rmSync(file, { force: true });
    return;
  }
  // pages that have nothing on them yet stay out, exactly like their "noindex"
  const empty = [!products.length && "/products/", !work.length && "/work/"];
  const urls = pages
    .filter((p) => !empty.includes(p))
    .map((p) => `  <url><loc>${site.url}${p}</loc><lastmod>${updated}</lastmod></url>`)
    .join("\n");
  writeFileSync(
    file,
    `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`,
  );
}

/**
 * llms.txt: a short plain-text summary of the site for AI assistants that read it.
 * Google does not use this file. It is made from the same data as the pages, so it cannot say anything else.
 */
export function writeLlms() {
  const file = join(process.cwd(), "public", "llms.txt");
  if (!LIVE) {
    rmSync(file, { force: true });
    return;
  }
  const lines = [
    `# ${site.name}`,
    "",
    `> ${site.description}`,
    "",
    home.faq.items[1].a,
    "",
    "## Services",
    "",
    ...services.map((s) => `- [${s.slug === "agencies" ? "White-label development for agencies" : s.name}](${site.url}/${s.slug}/): ${s.meta.description}`),
    "",
    "## Answers",
    "",
    ...home.faq.items.map((f) => `- ${f.q} ${f.a}`),
    "",
    "## Contact",
    "",
    `- [Get your plan](${site.url}/#plan): five short questions, and a plan to send by WhatsApp or email.`,
    `- [Contact](${site.url}/contact/)`,
    ...(contact.email ? [`- Email: ${contact.email}`] : []),
    ...(contact.whatsapp ? [`- WhatsApp: +${contact.whatsapp}`] : []),
    "",
    `Last updated: ${updated}`,
    "",
  ];
  writeFileSync(file, lines.join("\n"));
}
