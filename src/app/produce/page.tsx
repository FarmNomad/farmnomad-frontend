import type { Metadata } from "next";
import { connection } from "next/server";
import { Suspense } from "react";
import { GridSkeleton, PublicProductCard, PublicShell, Unavailable } from "@/components/site/PublicShell";
import { tryProducts } from "@/lib/publicApi";

export const metadata: Metadata = {
  title: "Fresh produce from UK farms | FarmNomad",
  description: "Vegetables, fruit, dairy and more, straight from farms in the North West, delivered by local drivers. See what's in season and order on FarmNomad.",
  alternates: { canonical: "/produce" },
};

export default function ProducePage() {
  return (
    <PublicShell>
      <h1 className="text-[clamp(2rem,1.4rem+2vw,3.25rem)] font-medium leading-tight tracking-[-0.03em]">Fresh from the farm this week</h1>
      <p className="mt-3 max-w-[56ch] text-lead text-muted">Everything here is listed by the farm that grew it, and delivered by a local driver.</p>
      <div className="mt-10">
        <Suspense fallback={<GridSkeleton />}>
          <Grid />
        </Suspense>
      </div>
    </PublicShell>
  );
}

async function Grid() {
  await connection();
  const products = await tryProducts();
  if (!products) return <Unavailable />;
  const live = products.filter((p) => p.quantityAvailable > 0);
  if (!live.length) return <p className="text-muted">Nothing listed right now. Farms add produce most days.</p>;
  return (
    <div className="grid grid-cols-2 gap-x-4 gap-y-8 md:grid-cols-4">
      {live.map((p) => (
        <PublicProductCard key={p.id} p={p} />
      ))}
    </div>
  );
}
