import type { MetadataRoute } from "next";
import { LIVE, site } from "@/data/site";

export const dynamic = "force-static";

// While the site is closed, crawlers may still visit: that is how they see "noindex".
export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: "*", allow: "/" },
    ...(LIVE ? { sitemap: `${site.url}/sitemap.xml` } : {}),
  };
}
