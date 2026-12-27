import type { Metadata } from "next";
import { site } from "@/data/site";

/** Title, description, canonical address and Open Graph for one page. */
export function pageMeta(path: string, title: string, description: string, options: { index?: boolean } = {}): Metadata {
  const full = path === "/" ? title : `${title} | ${site.name}`;
  return {
    title: { absolute: full },
    description,
    // a page with nothing on it yet stays out of search engines, but its links are still followed
    ...(options.index === false && { robots: { index: false, follow: true } }),
    alternates: { canonical: `${site.url}${path}` },
    openGraph: {
      title: full,
      description,
      url: `${site.url}${path}`,
      siteName: site.name,
      type: "website",
      images: [{ url: "/wc/og.jpg", width: 1200, height: 630, alt: "WebCraftify: we build what your business runs on. A small business system stands in front of the skyline of Colombo." }],
    },
    twitter: { card: "summary_large_image", title: full, description, images: ["/wc/og.jpg"] },
  };
}

/** The company, by one fixed name, so every page can point at the same one. */
export const organizationId = `${site.url}/#organization`;

/** "Home > this page", for search engines. */
export const crumbs = (path: string, name: string) => ({
  "@context": "https://schema.org",
  "@type": "BreadcrumbList",
  itemListElement: [
    { "@type": "ListItem", position: 1, name: "Home", item: `${site.url}/` },
    { "@type": "ListItem", position: 2, name, item: `${site.url}${path}` },
  ],
});
