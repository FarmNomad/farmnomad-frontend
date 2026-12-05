import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { GridSkeleton, PublicShell, Unavailable } from "@/components/site/PublicShell";
import { SITE, farmPath, gbp, idFrom, productPath, town, tryProducts } from "@/lib/publicApi";
import { allergenSummary } from "@/lib/allergens";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const id = idFrom((await params).slug);
  const p = (await tryProducts())?.find((x) => x.id === id);
  if (!p) return { title: "Produce | FarmNomad" };
  const where = town(p.pickupAddress);
  return {
    title: `${p.name} from ${p.farmerName ?? "a local farm"} | FarmNomad`,
    description: (p.description ?? `${p.name}, grown by ${p.farmerName}${where ? ` near ${where}` : ""}. Delivered by a local FarmNomad driver.`).slice(0, 160),
    alternates: { canonical: productPath(p) },
    openGraph: { title: p.name, images: p.coverImageUrl ? [p.coverImageUrl] : undefined, type: "website", locale: "en_GB" },
  };
}

export default function ProductPublicPage({ params }: Props) {
  return (
    <PublicShell>
      <Suspense fallback={<GridSkeleton />}>
        <Detail params={params} />
      </Suspense>
    </PublicShell>
  );
}

async function Detail({ params }: Props) {
  const id = idFrom((await params).slug);
  const products = await tryProducts();
  if (!products) return <Unavailable />;
  const p = products.find((x) => x.id === id);
  if (!p) notFound();
  const where = town(p.pickupAddress);
  const allergens = allergenSummary(p.allergens);
  // Structured data, so search results can show the price and stock.
  const ld = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: p.name,
    description: p.description,
    image: p.coverImageUrl ? [p.coverImageUrl] : undefined,
    category: p.category,
    brand: { "@type": "Brand", name: p.farmerName },
    offers: {
      "@type": "Offer",
      priceCurrency: "GBP",
      price: p.price.toFixed(2),
      availability: p.quantityAvailable > 0 ? "https://schema.org/InStock" : "https://schema.org/OutOfStock",
      url: `${SITE}${productPath(p)}`,
    },
  };
  return (
    <div className="grid gap-10 md:grid-cols-2 md:gap-14">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld).replace(/</g, "\\u003c") }} />
      <div className="relative aspect-square overflow-hidden rounded-3xl bg-sunken">{p.coverImageUrl && <Image src={p.coverImageUrl} alt={p.name} fill priority sizes="(min-width: 768px) 50vw, 100vw" className="object-cover" />}</div>
      <div>
        <p className="text-muted">{p.category}</p>
        <h1 className="mt-1 text-[clamp(2rem,1.4rem+2vw,3rem)] font-medium leading-tight tracking-[-0.03em]">{p.name}</h1>
        <p className="mt-3 text-body">
          Grown by{" "}
          <Link href={farmPath(p)} className="font-medium underline underline-offset-2">
            {p.farmerName}
          </Link>
          {where ? `, near ${where}` : ""}
        </p>
        <p className="mt-6 tabular text-[2rem] font-medium">{gbp(p.price)}</p>
        <p className="text-small text-muted">{p.quantityAvailable > 0 ? `${p.quantityAvailable} available` : "Sold out for now"}</p>
        {p.description && <p className="mt-6 max-w-[60ch] leading-relaxed text-ink/85">{p.description}</p>}
        {allergens && (
          <p className="mt-4 text-small">
            <strong>Allergens:</strong> {allergens}
          </p>
        )}
        <Link href={`/marketplace/${p.id}`} className="mt-8 inline-flex h-12 items-center rounded-full bg-solid px-6 font-medium text-on-solid">
          Order on FarmNomad
        </Link>
        <p className="mt-3 text-small text-muted">Delivered by a local driver. You&apos;ll log in or create a free account to order.</p>
      </div>
    </div>
  );
}
