"use client";

import { useState } from "react";
import { toast } from "sonner";
import { useRecordPackingMutation } from "@/lib/api/farmnomad";
import type { Order } from "@/lib/types/api";
import { loadOf } from "@/lib/jobs";
import { apiError } from "@/lib/api/errors";
import { cn } from "@/lib/cn";
import { Field, input } from "./ProductSheet";
import { Button } from "./ui";

/** The farmer says what they packed, so drivers can tell whether it fits their vehicle. */
export function PackingForm({ order }: { order: Order }) {
  const est = loadOf(order);
  const [boxes, setBoxes] = useState(String(order.packageCount ?? 1));
  const [kg, setKg] = useState(order.weightKg != null ? String(order.weightKg) : est.kg ? String(est.kg) : "");
  const [chilled, setChilled] = useState(order.chilled ?? est.chilled);
  const [tried, setTried] = useState(false);
  const [save, { isLoading }] = useRecordPackingMutation();
  const n = Number(boxes);
  const w = kg.trim() === "" ? undefined : Number(kg);
  const boxError = !Number.isInteger(n) || n < 1 ? "At least 1 box." : undefined;
  const kgError = w !== undefined && !(w > 0) ? "Leave it empty, or a weight above 0." : undefined;

  async function submit() {
    setTried(true);
    if (boxError || kgError) return;
    try {
      await save({ id: order.id, packageCount: n, weightKg: w, chilled }).unwrap();
      toast.success("Packing saved", { description: "Drivers see the boxes and weight before they accept." });
    } catch (e) {
      toast.error("Couldn't save that", { description: apiError(e, "Try again in a moment.") });
    }
  }

  return (
    <section aria-label="What's in the box" className="grid gap-3 rounded-xl p-4 shadow-[0_0_0_1px_var(--a-line)]">
      <div>
        <p className="font-medium">What&apos;s in the box</p>
        <p className="mt-0.5 text-ui-sm text-app-muted">
          {order.packageCount ? "Drivers can see this order." : "Drivers see this order once you save, so they only come for what's ready."}
        </p>
      </div>
      <div className="grid grid-cols-2 gap-3">
        <Field label="Boxes or bags" required error={tried ? boxError : undefined}>
          <input inputMode="numeric" value={boxes} onChange={(e) => setBoxes(e.target.value.replace(/\D/g, ""))} className={cn(input(!!(tried && boxError)), "num")} />
        </Field>
        <Field label="Total weight" error={tried ? kgError : undefined} hint={est.kg && order.weightKg == null ? `About ${est.kg} kg from the listing` : "In kg"}>
          <input inputMode="decimal" value={kg} onChange={(e) => setKg(e.target.value.replace(/[^\d.]/g, ""))} placeholder="kg" className={cn(input(!!(tried && kgError)), "num")} />
        </Field>
      </div>
      <label className="flex items-center gap-2 text-ui-sm">
        <input type="checkbox" checked={chilled} onChange={(e) => setChilled(e.target.checked)} className="size-4 accent-[var(--a-accent)]" />
        Must stay chilled
      </label>
      <Button size="sm" variant="primary" disabled={isLoading} onClick={submit} className="justify-self-start">
        {isLoading ? "Saving…" : "Save packing"}
      </Button>
    </section>
  );
}
