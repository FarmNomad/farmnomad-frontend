import type { MetadataRoute } from "next";
import { SITE, farmPath, productPath, tryProducts } from "@/lib/publicApi";

/** Public pages for search engines. Product and farm pages are added when the API answers. */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const fixed = ["", "/produce", "/terms", "/privacy", "/refunds", "/cookies"].map((path) => ({ url: `${SITE}${path}`, changeFrequency: "weekly" as const }));
  const products = (await tryProducts()) ?? [];
  const farms = new Map(products.map((p) => [p.farmerId, p]));
  return [
    ...fixed,
    ...products.filter((p) => p.quantityAvailable > 0).map((p) => ({ url: `${SITE}${productPath(p)}`, lastModified: p.updatedAt ?? p.createdAt, changeFrequency: "daily" as const })),
    ...[...farms.values()].map((p) => ({ url: `${SITE}${farmPath(p)}`, changeFrequency: "weekly" as const })),
  ];
}
