import type { MetadataRoute } from "next";
import { SITE } from "@/lib/publicApi";

/** Index the public site; keep signed-in screens and auth pages out. */
export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: "*", allow: ["/", "/produce", "/farms"], disallow: ["/dashboard", "/marketplace", "/orders", "/cart", "/checkout", "/profile", "/jobs", "/admin", "/messages", "/api"] },
    sitemap: `${SITE}/sitemap.xml`,
  };
}
