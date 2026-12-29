import type { MetadataRoute } from "next";
import { SITE_URL } from "../lib/seo.ts";

// Les pages de vœux (/w/…) sont privées par nature : aucun robot ne doit les explorer.
export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: ["/w/", "/api/"],
      },
    ],
    sitemap: `${SITE_URL}/sitemap.xml`,
    host: SITE_URL,
  };
}
