import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { GridSkeleton, PublicProductCard, PublicShell, Unavailable } from "@/components/site/PublicShell";
import { farmPath, idFrom, town, tryProducts } from "@/lib/publicApi";

type Props = { params: Promise<{ slug: string }> };

/** A farm's public page: who they are and what they're selling. Built from their listings. */
async function farmOf(slug: string) {
  const id = idFrom(slug);
  const products = await tryProducts();
  if (!products) return null;
  const mine = products.filter((p) => p.farmerId === id);
  return { id, products: mine, name: mine[0]?.farmerName, where: town(mine[0]?.pickupAddress) };
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const f = await farmOf((await params).slug);
  if (!f?.name) return { title: "Farm | FarmNomad" };
  return {
    title: `${f.name}${f.where ? `, ${f.where}` : ""} | FarmNomad`,
    description: `Buy direct from ${f.name}${f.where ? ` near ${f.where}` : ""}: ${f.products
      .slice(0, 4)
      .map((p) => p.name.toLowerCase())
      .join(", ")} and more, delivered by local drivers.`,
    alternates: { canonical: farmPath(f.products[0]) },
  };
}

export default function FarmPage({ params }: Props) {
  return (
    <PublicShell>
      <Suspense fallback={<GridSkeleton />}>
        <Farm params={params} />
      </Suspense>
    </PublicShell>
  );
}

async function Farm({ params }: Props) {
  const f = await farmOf((await params).slug);
  if (!f) return <Unavailable />;
  if (!f.name) notFound();
  const live = f.products.filter((p) => p.quantityAvailable > 0);
  return (
    <>
      <p className="text-muted">{f.where ? `Farm near ${f.where}` : "Farm"}</p>
      <h1 className="mt-1 text-[clamp(2rem,1.4rem+2vw,3.25rem)] font-medium leading-tight tracking-[-0.03em]">{f.name}</h1>
      <p className="mt-3 max-w-[56ch] text-lead text-muted">Buy direct from the farm. Every order is packed here and delivered by a local driver.</p>
      <h2 className="mt-12 text-[1.375rem] font-medium">On sale now</h2>
      {live.length ? (
        <div className="mt-5 grid grid-cols-2 gap-x-4 gap-y-8 md:grid-cols-4">
          {live.map((p) => (
            <PublicProductCard key={p.id} p={p} />
          ))}
        </div>
      ) : (
        <p className="mt-3 text-muted">Nothing listed right now. Check back soon.</p>
      )}
    </>
  );
}
