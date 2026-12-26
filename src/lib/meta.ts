import type { Metadata } from "next";
import { site } from "@/data/site";

/** Title, description, canonical address and Open Graph for one page. */
export function pageMeta(path: string, title: string, description: string): Metadata {
  const full = path === "/" ? title : `${title} | ${site.name}`;
  return {
    title: { absolute: full },
    description,
    alternates: { canonical: `${site.url}${path}` },
    openGraph: {
      title: full,
      description,
      url: `${site.url}${path}`,
      siteName: site.name,
      type: "website",
      images: [{ url: "/wc/og.jpg", width: 1200, height: 630, alt: "The WebCraftify track: one ball rides through a website, a shop, a wheel and rising bars." }],
    },
    twitter: { card: "summary_large_image", title: full, description, images: ["/wc/og.jpg"] },
  };
}
