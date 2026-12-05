import { cacheLife } from "next/cache";
import type { Product } from "@/lib/types/api";

/**
 * Server-side reads for the public pages search engines see (/produce, /farms). Cached for an
 * hour so a sleeping backend doesn't slow every visit. A failed read throws, which is never
 * cached, so the next visit tries again.
 */
const API = (process.env.NEXT_PUBLIC_API_URL ?? "").replace(/\/$/, "");
export const SITE = (process.env.NEXT_PUBLIC_SITE_URL ?? "https://farmnomad.co.uk").replace(/\/$/, "");

async function getJson<T>(path: string): Promise<T> {
  const res = await fetch(`${API}${path}`, { headers: { Accept: "application/json" }, signal: AbortSignal.timeout(60_000) });
  if (!res.ok) throw new Error(`${path}: ${res.status}`);
  return (await res.json()) as T;
}

export async function publicProducts(): Promise<Product[]> {
  "use cache";
  cacheLife("hours");
  const data = await getJson<Product[] | { content?: Product[] }>("/products");
  return Array.isArray(data) ? data : (data.content ?? []);
}

/** The list, or null when the API can't be reached right now. */
export async function tryProducts(): Promise<Product[] | null> {
  try {
    return await publicProducts();
  } catch {
    return null;
  }
}

export const slugify = (s: string) =>
  s
    .toLowerCase()
    .replace(/&/g, " and ")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

/** "/produce/12-chantenay-carrots": the id finds it, the words help people and search engines. */
export const productPath = (p: Pick<Product, "id" | "name">) => `/produce/${p.id}-${slugify(p.name)}`;
export const farmPath = (p: Pick<Product, "farmerId" | "farmerName">) => `/farms/${p.farmerId}-${slugify(p.farmerName ?? "farm")}`;
export const idFrom = (param: string) => Number(param.split("-")[0]);

export const gbp = (n: number) => new Intl.NumberFormat("en-GB", { style: "currency", currency: "GBP" }).format(n);
/** "Preston" from "22 Market Street, Preston, PR1 3XY": the last part that isn't a postcode. */
export function town(address?: string) {
  const parts = (address ?? "").split(",").map((x) => x.trim().replace(/\s+[A-Z]{1,2}\d[A-Z\d]?\s*\d[A-Z]{2}$/i, "")).filter((x) => x && !/^[A-Z]{1,2}\d[A-Z\d]?\s*\d[A-Z]{2}$/i.test(x));
  return parts.length > 1 ? parts[parts.length - 1] : undefined;
}
