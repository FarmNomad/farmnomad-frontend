"use client";

import { CalendarBlank } from "@phosphor-icons/react/dist/ssr";
import { WINDOWS, dayLabel, deliveryDays, type DeliveryWindow } from "@/lib/slots";
import { cn } from "@/lib/cn";

export type Slot = { date: string; window: DeliveryWindow };

/** Choose a delivery day and window at checkout. */
export function SlotPicker({ value, onChange, error }: { value: Slot | null; onChange: (s: Slot) => void; error?: string }) {
  const days = deliveryDays();
  const chip = (on: boolean) =>
    cn("rounded-xl px-3 py-2 text-left transition-[background-color,box-shadow] active:scale-[0.98]", on ? "bg-app-accent-soft shadow-[inset_0_0_0_1.5px_var(--a-accent)]" : "shadow-[inset_0_0_0_1px_var(--a-line-strong)] hover:bg-app-hover");
  return (
    <section className="rounded-xl p-5 shadow-[0_0_0_1px_var(--a-line)]" aria-labelledby="slot-title">
      <h2 id="slot-title" className="flex items-center gap-2 font-medium">
        <CalendarBlank className="size-4 text-app-muted" /> Delivery day
      </h2>
      <p className="mt-0.5 text-ui-sm text-app-faint">Farms pick and pack the day before, so it&apos;s as fresh as it gets.</p>
      <div className="mt-3 flex gap-1.5 overflow-x-auto pb-1" role="radiogroup" aria-label="Day">
        {days.map((d) => (
          <button key={d} type="button" role="radio" aria-checked={value?.date === d} onClick={() => onChange({ date: d, window: value?.window ?? "MORNING" })} className={cn(chip(value?.date === d), "shrink-0 text-ui-sm font-medium")}>
            {dayLabel(d)}
          </button>
        ))}
      </div>
      {value && (
        <div className="mt-2 grid grid-cols-3 gap-1.5" role="radiogroup" aria-label="Time">
          {WINDOWS.map(([k, label, hours]) => (
            <button key={k} type="button" role="radio" aria-checked={value.window === k} onClick={() => onChange({ ...value, window: k })} className={chip(value.window === k)}>
              <span className="block text-ui-sm font-medium">{label}</span>
              <span className="num block text-[12px] text-app-faint">{hours}</span>
            </button>
          ))}
        </div>
      )}
      {error && <p className="mt-2 text-ui-sm text-app-red">{error}</p>}
    </section>
  );
}
