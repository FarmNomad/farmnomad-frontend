import Link from "next/link";
import type { ReactNode } from "react";
import { Logo } from "@/components/ui";

export const LEGAL_PAGES = [
  ["/terms", "Terms of service"],
  ["/privacy", "Privacy policy"],
  ["/refunds", "Refunds and cancellations"],
  ["/cookies", "Cookies"],
] as const;

export const SUPPORT_EMAIL = "hello@farmnomad.co.uk";

/** One legal page: title, last-updated date, and sections. Plain, readable, printable. */
export function LegalPage({ title, updated, intro, children }: { title: string; updated: string; intro: ReactNode; children: ReactNode }) {
  return (
    <div className="min-h-svh bg-canvas text-ink">
      <header className="gutter border-b border-line py-5">
        <div className="wrap flex items-center justify-between gap-4">
          <Link href="/" aria-label="FarmNomad home">
            <Logo />
          </Link>
          <Link href="/marketplace" className="text-small text-muted hover:text-ink">
            Go to the app
          </Link>
        </div>
      </header>
      <main className="gutter py-12 md:py-16">
        <article className="mx-auto max-w-[68ch]">
          <h1 className="text-[clamp(2rem,1.4rem+2vw,3rem)] font-medium leading-tight tracking-[-0.03em]">{title}</h1>
          <p className="mt-2 text-small text-muted">Last updated {updated}</p>
          {/* Until a solicitor has read them, these say so. Remove once they have. */}
          <p className="mt-6 rounded-xl border border-line bg-sunken px-4 py-3 text-small text-muted">
            Draft for review. FarmNomad is preparing to launch; this page will be checked by a solicitor before real orders are taken.
          </p>
          <div className="mt-8 text-body leading-relaxed text-ink/90">{intro}</div>
          <div className="legal mt-10 grid gap-10">{children}</div>
          <nav aria-label="Legal" className="mt-16 flex flex-wrap gap-x-6 gap-y-2 border-t border-line pt-6 text-small text-muted">
            {LEGAL_PAGES.map(([href, label]) => (
              <Link key={href} href={href} className="hover:text-ink">
                {label}
              </Link>
            ))}
          </nav>
        </article>
      </main>
    </div>
  );
}

export function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="grid gap-3">
      <h2 className="text-[1.375rem] font-medium tracking-[-0.02em]">{title}</h2>
      <div className="grid gap-3 text-body leading-relaxed text-ink/85 [&_a]:text-link [&_a]:underline [&_li]:ml-5 [&_li]:list-disc [&_ul]:grid [&_ul]:gap-1.5">{children}</div>
    </section>
  );
}

export const Email = () => <a href={`mailto:${SUPPORT_EMAIL}`}>{SUPPORT_EMAIL}</a>;
