"use client";

import { useState } from "react";
import { toast } from "sonner";
import { ArrowsClockwise } from "@phosphor-icons/react/dist/ssr";
import { useCreateSubscriptionMutation } from "@/lib/api/farmnomad";
import { apiError } from "@/lib/api/errors";
import type { Product, SubscriptionFrequency } from "@/lib/types/api";
import { WINDOWS, type DeliveryWindow } from "@/lib/slots";
import { QtyStepper } from "./QtyStepper";
import { Button, gbp } from "@/components/app/ui";
import { cn } from "@/lib/cn";

const DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat"] as const;

/**
 * A regular delivery of this product: weekly or fortnightly, on a day and window. Payment is set
 * up on Stripe (a subscription), charged before each delivery; pause, skip or cancel any time.
 */
export function SubscribeBox({ p }: { p: Product }) {
  const [open, setOpen] = useState(false);
  const [qty, setQty] = useState(1);
  const [frequency, setFrequency] = useState<SubscriptionFrequency>("WEEKLY");
  const [day, setDay] = useState<(typeof DAYS)[number]>("Fri");
  const [window, setWindow] = useState<DeliveryWindow>("MORNING");
  const [create, { isLoading }] = useCreateSubscriptionMutation();
  const chip = (on: boolean) => cn("h-8 rounded-full px-3 text-ui-sm font-medium transition-colors", on ? "bg-app-primary text-app-on-primary" : "text-app-muted shadow-[inset_0_0_0_1px_var(--a-line-strong)] hover:bg-app-hover");

  async function start() {
    try {
      const { checkoutUrl } = await create({ productId: p.id, quantity: qty, frequency, dayOfWeek: day.toUpperCase(), deliveryWindow: window }).unwrap();
      if (!/^https?:\/\//i.test(checkoutUrl)) throw new Error("No payment link");
      globalThis.location.href = checkoutUrl;
    } catch (e) {
      toast.error("Couldn't start the subscription", { description: apiError(e, "You haven't been charged. Try again in a moment.") });
    }
  }

  if (!open)
    return (
      <button onClick={() => setOpen(true)} className="mt-3 flex w-full items-center gap-3 rounded-xl p-3.5 text-left shadow-[0_0_0_1px_var(--a-line)] transition-colors hover:bg-app-hover">
        <ArrowsClockwise className="size-5 shrink-0 text-app-accent" />
        <span>
          <span className="block font-medium">Get it every week</span>
          <span className="block text-ui-sm text-app-faint">Regular delivery. Skip, pause or cancel any time.</span>
        </span>
      </button>
    );

  return (
    <div className="mt-3 grid gap-4 rounded-xl p-4 shadow-[0_0_0_1px_var(--a-line)]">
      <p className="flex items-center gap-2 font-medium">
        <ArrowsClockwise className="size-4 text-app-accent" /> Regular delivery
      </p>
      <div className="flex flex-wrap items-center gap-3">
        <QtyStepper value={qty} max={Math.max(1, p.quantityAvailable)} label={p.name} removable={false} onChange={(n) => setQty(Math.max(1, n))} />
        <div className="flex gap-1.5" role="radiogroup" aria-label="How often">
          <button type="button" role="radio" aria-checked={frequency === "WEEKLY"} onClick={() => setFrequency("WEEKLY")} className={chip(frequency === "WEEKLY")}>
            Every week
          </button>
          <button type="button" role="radio" aria-checked={frequency === "FORTNIGHTLY"} onClick={() => setFrequency("FORTNIGHTLY")} className={chip(frequency === "FORTNIGHTLY")}>
            Every 2 weeks
          </button>
        </div>
      </div>
      <div className="flex flex-wrap gap-1.5" role="radiogroup" aria-label="Day">
        {DAYS.map((d) => (
          <button key={d} type="button" role="radio" aria-checked={day === d} onClick={() => setDay(d)} className={chip(day === d)}>
            {d}
          </button>
        ))}
      </div>
      <div className="flex flex-wrap gap-1.5" role="radiogroup" aria-label="Time">
        {WINDOWS.map(([k, label, hours]) => (
          <button key={k} type="button" role="radio" aria-checked={window === k} onClick={() => setWindow(k)} className={chip(window === k)}>
            {label} <span className="num opacity-70">{hours}</span>
          </button>
        ))}
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <Button variant="ghost" onClick={() => setOpen(false)}>
          Not now
        </Button>
        <Button variant="primary" className="h-10 flex-1" disabled={isLoading} onClick={start}>
          {isLoading ? "Opening secure payment…" : (
            <>
              Subscribe · <span className="num">{gbp(p.price * qty)}</span> {frequency === "WEEKLY" ? "a week" : "every 2 weeks"}
            </>
          )}
        </Button>
      </div>
      <p className="text-ui-sm text-app-faint">Plus delivery, shown on the payment page. Charged before each delivery, at the farm&apos;s price that week.</p>
    </div>
  );
}
