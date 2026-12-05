"use client";

import { Warning, ShieldCheck, Question } from "@phosphor-icons/react/dist/ssr";
import { ALLERGENS, allergenLabel, type AllergenInfo } from "@/lib/allergens";
import { cn } from "@/lib/cn";

const chip = (on: boolean) =>
  cn(
    "h-8 rounded-full px-3 text-ui-sm font-medium transition-[background-color,box-shadow,color] active:scale-[0.97]",
    on ? "bg-app-amber/15 text-app-amber shadow-[inset_0_0_0_1px_currentColor]" : "text-app-muted shadow-[inset_0_0_0_1px_var(--a-line-strong)] hover:bg-app-hover",
  );

/**
 * The seller picks what's in it, or confirms it has none of the 14. `value` null means they
 * haven't said yet, which `required` turns into an error.
 */
export function AllergenPicker({ value, onChange, error, intro, required = true }: { value: AllergenInfo; onChange: (v: string[] | null) => void; error?: string; intro?: string; required?: boolean }) {
  const list = value ?? [];
  const none = value != null && value.length === 0;
  // Unticking the last one means "not said", never "none": that takes the box below.
  const toggle = (k: string) => {
    const next = list.includes(k) ? list.filter((x) => x !== k) : [...list, k];
    onChange(next.length ? next : null);
  };
  return (
    <div className="grid gap-2" role="group" aria-label="Allergens" aria-invalid={!!error}>
      <p className="font-medium">
        Allergens {required && <span className="text-app-faint">*</span>}
      </p>
      <p className="-mt-1 text-ui-sm text-app-faint">{intro ?? "Tick every one of the 14 it contains. UK law says buyers must be told."}</p>
      <div className="flex flex-wrap gap-1.5">
        {ALLERGENS.map(([k, label]) => (
          <button key={k} type="button" aria-pressed={list.includes(k)} onClick={() => toggle(k)} className={chip(list.includes(k))}>
            {label}
          </button>
        ))}
      </div>
      <label className="mt-1 flex items-center gap-2 text-ui-sm">
        <input type="checkbox" checked={none} onChange={(e) => onChange(e.target.checked ? [] : null)} className="size-4 accent-[var(--a-accent)]" />
        It contains none of these
      </label>
      {error && <p className="text-ui-sm text-app-red">{error}</p>}
    </div>
  );
}

/** What a buyer sees. Never declared means "ask", never "none". */
export function AllergenPanel({ value, askWho = "the seller", className }: { value: AllergenInfo; askWho?: string; className?: string }) {
  const box = "flex items-start gap-2.5 rounded-xl px-3.5 py-3 text-ui-sm";
  if (value == null)
    return (
      <p className={cn(box, "bg-app-hover text-app-muted", className)}>
        <Question className="mt-0.5 size-4 shrink-0" />
        <span>
          <span className="font-medium text-app-text">Allergens not listed.</span> If you have an allergy, message {askWho} before you order.
        </span>
      </p>
    );
  if (!value.length)
    return (
      <p className={cn(box, "bg-app-accent-soft text-app-text", className)}>
        <ShieldCheck weight="fill" className="mt-0.5 size-4 shrink-0 text-app-accent" />
        <span>Contains none of the 14 main allergens, as declared by {askWho}.</span>
      </p>
    );
  return (
    <div className={cn(box, "bg-app-amber/10 text-app-text", className)}>
      <Warning weight="fill" className="mt-0.5 size-4 shrink-0 text-app-amber" />
      <span>
        <span className="font-medium">Contains: </span>
        {value.map((k, i) => (
          <span key={k}>
            <strong className="font-semibold">{allergenLabel(k)}</strong>
            {i < value.length - 1 ? ", " : ""}
          </span>
        ))}
      </span>
    </div>
  );
}
