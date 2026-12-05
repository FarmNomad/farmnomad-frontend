"use client";

import Link from "next/link";
import Script from "next/script";
import { useSyncExternalStore } from "react";

/**
 * Analytics only run when configured (NEXT_PUBLIC_PLAUSIBLE_DOMAIN) and the visitor said yes.
 * Not configured: no banner, nothing loads. The choice is remembered on this device only.
 */
const DOMAIN = process.env.NEXT_PUBLIC_PLAUSIBLE_DOMAIN;
const KEY = "fn_consent";
type Choice = "analytics" | "essential" | null;

const listeners = new Set<() => void>();
function read(): Choice {
  try {
    const v = localStorage.getItem(KEY);
    return v === "analytics" || v === "essential" ? v : null;
  } catch {
    return null;
  }
}
function choose(c: Exclude<Choice, null>) {
  try {
    localStorage.setItem(KEY, c);
  } catch {}
  listeners.forEach((l) => l());
}
const subscribe = (l: () => void) => {
  listeners.add(l);
  return () => listeners.delete(l);
};
// On the server, and before hydration, there's no choice to read: "pending" shows nothing.
const useChoice = () => useSyncExternalStore(subscribe, read, () => "pending" as const);

/** Mounted once in the root layout: the banner until a choice is made, then the script if allowed. */
export function Analytics() {
  const choice = useChoice();
  if (!DOMAIN) return null;
  if (choice === "analytics") return <Script defer data-domain={DOMAIN} src="https://plausible.io/js/script.js" strategy="afterInteractive" />;
  if (choice !== null) return null;
  return (
    <div role="dialog" aria-label="Cookie choice" className="fixed inset-x-3 bottom-3 z-[70] mx-auto max-w-xl rounded-2xl bg-[#10251B] p-4 text-[#F5F6F1] shadow-[0_20px_50px_-20px_rgb(0_0_0/0.6)] sm:bottom-5 sm:p-5">
      <p className="text-[15px] leading-snug">
        We use privacy-friendly analytics to see what works and fix what doesn&apos;t. No ads, no tracking across sites.{" "}
        <Link href="/cookies" className="underline underline-offset-2">
          More about cookies
        </Link>
      </p>
      <div className="mt-3 flex flex-wrap gap-2">
        <button onClick={() => choose("analytics")} className="h-9 rounded-full bg-[#B9E66F] px-4 text-[14px] font-medium text-[#08130E]">
          Allow analytics
        </button>
        <button onClick={() => choose("essential")} className="h-9 rounded-full px-4 text-[14px] font-medium shadow-[inset_0_0_0_1px_rgb(245_246_241/0.4)]">
          Essential only
        </button>
      </div>
    </div>
  );
}

/** On the Cookies page: see and change the choice. */
export function CookieChoice() {
  const choice = useChoice();
  if (!DOMAIN) return <p className="text-muted">Analytics aren&apos;t switched on yet, so nothing is stored beyond what&apos;s needed to work.</p>;
  return (
    <div className="flex flex-wrap items-center gap-3">
      <span className="text-muted">Your choice: {choice === "analytics" ? "analytics allowed" : choice === "essential" ? "essential only" : "not made yet"}.</span>
      <button onClick={() => choose(choice === "analytics" ? "essential" : "analytics")} className="h-9 rounded-full px-4 text-small font-medium shadow-[inset_0_0_0_1px_var(--color-line)]">
        {choice === "analytics" ? "Turn analytics off" : "Allow analytics"}
      </button>
    </div>
  );
}
