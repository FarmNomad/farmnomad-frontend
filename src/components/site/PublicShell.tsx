import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";
import { Logo } from "@/components/ui";
import { LEGAL_PAGES } from "./LegalPage";
import type { Product } from "@/lib/types/api";
import { farmPath, gbp, productPath, town } from "@/lib/publicApi";

/** The frame for public pages: logo, a way into the app, and the legal links. */
export function PublicShell({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-svh flex-col bg-canvas text-ink">
      <header className="gutter border-b border-line py-4">
        <div className="wrap flex items-center justify-between gap-4">
          <Link href="/" aria-label="FarmNomad home">
            <Logo />
          </Link>
          <nav className="flex items-center gap-5 text-small">
            <Link href="/produce" className="text-muted hover:text-ink">
              Produce
            </Link>
            <Link href="/login" className="rounded-full bg-solid px-4 py-2 font-medium text-on-solid">
              Log in to order
            </Link>
          </nav>
        </div>
      </header>
      <main className="gutter flex-1 py-10 md:py-14">
        <div className="wrap">{children}</div>
      </main>
      <footer className="gutter border-t border-line py-6 text-small text-muted">
        <div className="wrap flex flex-wrap justify-between gap-3">
          <p>© 2026 FarmNomad. Food straight from UK farms.</p>
          <nav aria-label="Legal" className="flex flex-wrap gap-4">
            {LEGAL_PAGES.map(([href, label]) => (
              <Link key={href} href={href} className="hover:text-ink">
                {label}
              </Link>
            ))}
          </nav>
        </div>
      </footer>
    </div>
  );
}

/** A product tile linking to its public page. */
export function PublicProductCard({ p }: { p: Product }) {
  return (
    <article className="grid gap-3">
      <Link href={productPath(p)} className="relative block aspect-square overflow-hidden rounded-2xl bg-sunken">
        {p.coverImageUrl && <Image src={p.coverImageUrl} alt={p.name} fill sizes="(min-width: 1024px) 22vw, 45vw" className="object-cover" />}
      </Link>
      <div>
        <Link href={productPath(p)} className="font-medium hover:underline">
          {p.name}
        </Link>
        <p className="text-small text-muted">
          <Link href={farmPath(p)} className="hover:underline">
            {p.farmerName}
          </Link>
          {town(p.pickupAddress) ? ` · ${town(p.pickupAddress)}` : ""}
        </p>
        <p className="mt-1 tabular font-medium">{gbp(p.price)}</p>
      </div>
    </article>
  );
}

export function GridSkeleton() {
  return (
    <div className="grid grid-cols-2 gap-x-4 gap-y-8 md:grid-cols-4">
      {Array.from({ length: 8 }, (_, i) => (
        <div key={i} className="aspect-square animate-pulse rounded-2xl bg-sunken" />
      ))}
    </div>
  );
}

export function Unavailable() {
  return (
    <p className="rounded-2xl bg-sunken p-8 text-center text-muted">
      We couldn&apos;t load the produce just now. <Link href="/marketplace" className="text-link underline">Open the marketplace</Link> or try again in a minute.
    </p>
  );
}
