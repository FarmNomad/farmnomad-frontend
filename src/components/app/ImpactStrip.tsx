"use client";

import { Leaf, ForkKnife, Cloud, Barn } from "@phosphor-icons/react/dist/ssr";
import { CO2E_PER_KG, KG_PER_MEAL, type Impact } from "@/lib/impact";
import { cn } from "@/lib/cn";

const n = (v: number) => v.toLocaleString("en-GB");

/**
 * A row of impact figures. `kind` words it: food rescued (farmers, food groups, admin) or food
 * bought locally (buyers). Hidden until there's something to show.
 */
export function ImpactStrip({ impact, kind, className }: { impact?: Impact; kind: "rescued" | "local" | "received"; className?: string }) {
  if (!impact || impact.kg <= 0) return null;
  const items =
    kind === "local"
      ? [
          { icon: Leaf, value: `${n(impact.kg)} kg`, label: "bought direct from farms" },
          { icon: Barn, value: n(impact.farms), label: impact.farms === 1 ? "local farm supported" : "local farms supported" },
          { icon: ForkKnife, value: n(impact.orders), label: impact.orders === 1 ? "delivery" : "deliveries" },
        ]
      : [
          { icon: Leaf, value: `${n(impact.kg)} kg`, label: kind === "received" ? "of food received" : "of food rescued" },
          { icon: ForkKnife, value: n(impact.meals), label: kind === "received" ? "meals for your community" : "meals' worth" },
          { icon: Cloud, value: `${n(impact.co2e)} kg`, label: "CO₂e kept out of the air" },
        ];
  return (
    <section aria-label="Your impact" className={cn("rounded-2xl bg-[#EAF2DF] p-4 text-[#10251B] dark:bg-[#141E15] dark:text-app-text sm:p-5", className)}>
      <p className="text-ui-sm font-medium uppercase tracking-wide text-app-accent">Your impact</p>
      <dl className="mt-3 grid grid-cols-3 gap-3">
        {items.map((i) => (
          <div key={i.label}>
            <dt className="sr-only">{i.label}</dt>
            <dd>
              <i.icon weight="duotone" className="mb-1 size-5 text-app-accent" />
              <span className="num block font-display text-[22px] font-medium leading-tight tracking-[-0.02em]">{i.value}</span>
              <span className="block text-ui-sm opacity-75">{i.label}</span>
            </dd>
          </div>
        ))}
      </dl>
      <p className="mt-3 text-[11px] opacity-60">
        Estimates: {KG_PER_MEAL * 1000} g a meal (WRAP){kind !== "local" ? `, ${CO2E_PER_KG} kg CO₂e saved per kg not wasted` : ""}.
      </p>
    </section>
  );
}
