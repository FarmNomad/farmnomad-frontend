"use client";

import Image from "@/components/app/AppImage";
import { useEffect, useRef, useState, type FormEvent, type KeyboardEvent, type ReactNode } from "react";
import { toast } from "sonner";
import { ImageSquare, Trash, Warning, X } from "@phosphor-icons/react/dist/ssr";
import { useCreateProductMutation, useDeleteProductMutation, useMeQuery, useUpdateProductMutation } from "@/lib/api/farmnomad";
import { apiError } from "@/lib/api/errors";
import { PRODUCT_CATEGORIES, daysUntil, type ProductWrite } from "@/lib/types/api";
import { cn } from "@/lib/cn";
import { FEATURES } from "@/lib/features";
import { modKey, shortcut } from "@/lib/platform";
import { useProfileGate } from "@/lib/hooks/useProfileGate";
import { PayoutsNotice } from "@/components/earnings/PayoutsNotice";
import { ProfileRequiredCard, profileIncomplete } from "@/components/profile/gates";
import { useApp } from "./AppState";
import { Sheet } from "./Sheet";
import { Button, Kbd } from "./ui";
import { AllergenPicker } from "./Allergens";

const empty = { name: "", description: "", price: "", quantityAvailable: "", category: "Vegetables", bestBeforeDate: "", dateType: "BEST_BEFORE" as "BEST_BEFORE" | "USE_BY", pickupAddress: "", tags: [] as string[], photos: [] as string[], allergens: null as string[] | null };
type Form = typeof empty;

// Photos picked in this session, by their preview URL. The form keeps URLs (for showing and
// ordering); this is how the real file is found again when the product is saved.
const pickedFiles = new Map<string, File>();
/** The file behind a preview URL from PhotosPicker, for forms that upload it themselves. */
export const pickedFile = (src: string) => pickedFiles.get(src);
type Errors = Partial<Record<keyof Form, string>>;

export function ProductSheet() {
  const { productSheet, setProductSheet } = useApp();
  const open = !!productSheet;
  const editing = productSheet?.mode === "edit" ? productSheet.product : null;

  const [f, setF] = useState<Form>(empty);
  const [errors, setErrors] = useState<Errors>({});
  // A farmer needs their farm details before listing: the pickup address comes from them.
  // The server can also say so (409), in case something slips past the check here.
  const gate = useProfileGate();
  const [serverGate, setServerGate] = useState<string[] | null>(null);
  const gated = !editing && gate.role === "FARMER" && (gate.needsProfile || !!serverGate);
  const [create, { isLoading: creating }] = useCreateProductMutation();
  const [update, { isLoading: updating }] = useUpdateProductMutation();
  const [del] = useDeleteProductMutation();
  const { data: me } = useMeQuery();
  const formRef = useRef<HTMLFormElement>(null);
  // A new listing starts from the farmer's own address.
  const myAddress = [me?.address, me?.city, me?.postcode].filter(Boolean).join(", ");

  useEffect(() => {
    if (!open) return;
    setErrors({});
    setServerGate(null);
    setF(
      editing
        ? {
            name: editing.name,
            description: editing.description ?? "",
            price: String(editing.price),
            quantityAvailable: String(editing.quantityAvailable),
            category: editing.category ?? "Other",
            bestBeforeDate: editing.bestBeforeDate ?? "",
            dateType: editing.dateType ?? "BEST_BEFORE",
            pickupAddress: editing.pickupAddress ?? "",
            tags: editing.tags ?? [],
            photos: [editing.coverImageUrl, ...(editing.imageUrls ?? [])].filter(Boolean) as string[],
            allergens: editing.allergens ?? null,
          }
        : { ...empty, pickupAddress: myAddress },
    );
  }, [open, editing]); // eslint-disable-line react-hooks/exhaustive-deps

  const close = () => setProductSheet(null);
  const set = <K extends keyof Form>(k: K, v: Form[K]) => {
    setF((s) => ({ ...s, [k]: v }));
    if (errors[k]) setErrors((e) => ({ ...e, [k]: undefined }));
  };

  const validate = (): Errors => {
    const e: Errors = {};
    if (!f.name.trim()) e.name = "Give the product a name buyers will recognise.";
    const price = Number(f.price);
    if (!f.price || Number.isNaN(price) || price <= 0) e.price = "Enter a price above £0.";
    const q = Number(f.quantityAvailable);
    if (f.quantityAvailable === "" || !Number.isInteger(q) || q < 0) e.quantityAvailable = "Enter a whole number, 0 or more.";
    return e;
  };

  async function submit(ev?: FormEvent) {
    ev?.preventDefault();
    const e = validate();
    setErrors(e);
    if (Object.keys(e).length) {
      formRef.current?.querySelector<HTMLElement>("[aria-invalid=true]")?.focus();
      return;
    }
    const body: ProductWrite = {
      name: f.name.trim(),
      description: f.description.trim() || undefined,
      price: Math.round(Number(f.price) * 100) / 100,
      quantityAvailable: Number(f.quantityAvailable),
      category: f.category,
      bestBeforeDate: f.bestBeforeDate || undefined,
      // Only sent once surplus deals are on: until then the API has no field for it.
      dateType: FEATURES.surplusDeals && f.bestBeforeDate ? f.dateType : undefined,
      pickupAddress: f.pickupAddress || undefined,
      tags: f.tags,
      allergens: f.allergens,
      // Only photos picked just now are sent, as files. The first photo is the cover
      // when it is a new one; photos already on the server stay as they are.
      coverImage: pickedFiles.get(f.photos[0] ?? ""),
      // Photos that were on the listing when it opened and have been taken out since.
      removeImageUrls: editing ? [...new Set([editing.coverImageUrl, ...(editing.imageUrls ?? [])])].filter((url): url is string => !!url && !f.photos.includes(url)) : undefined,
      images: f.photos
        .slice(1)
        .map((src) => pickedFiles.get(src))
        .filter((file): file is File => !!file),
    };
    try {
      if (editing) {
        await update({ id: editing.id, ...body }).unwrap();
        toast.success("Changes saved", { description: body.name });
      } else {
        await create(body).unwrap();
        toast.success("Product listed", { description: `${body.name} is live for buyers nearby.` });
      }
      close();
    } catch (err) {
      const missing = profileIncomplete(err);
      if (missing) return setServerGate(missing);
      // We stopped waiting, but the server may not have: saving again could add the photos twice.
      if ((err as { status?: string }).status === "TIMEOUT_ERROR") {
        toast.error("This is taking too long", { description: "It may still have saved. Check the listing before you try again." });
        return;
      }
      toast.error("That didn't save", { description: apiError(err, "Check your connection and try again.") });
    }
  }

  async function remove() {
    if (!editing) return;
    const snapshot = editing;
    // Deleting is permanent, so ask first.
    if (!window.confirm(`Delete ${snapshot.name}? This can't be undone.`)) return;
    close();
    try {
      await del(snapshot.id).unwrap();
    } catch (err) {
      toast.error(`Couldn't delete ${snapshot.name}`, { description: apiError(err, "Try again.") });
      return;
    }
    toast(`Deleted ${snapshot.name}`);
  }

  const onKeyDown = (e: KeyboardEvent) => {
    if ((e.metaKey || e.ctrlKey) && e.key === "Enter") submit();
  };

  const bb = f.bestBeforeDate ? daysUntil(f.bestBeforeDate) : null;

  return (
    <Sheet
      open={open}
      onClose={close}
      title={editing ? editing.name : "New product"}
      subtitle={editing ? "Edit listing" : "List something you've got ready to sell."}
      footer={
        <>
          {editing && (
            <Button variant="ghost" className="mr-auto text-app-red hover:text-app-red" onClick={remove}>
              <Trash className="size-4" /> Delete
            </Button>
          )}
          <Button variant="ghost" onClick={close}>
            Cancel
          </Button>
          {!gated && (
            <Button variant="primary" onClick={() => submit()} disabled={creating || updating} kbd={shortcut("↵")}>
              {editing ? "Save changes" : "List product"}
            </Button>
          )}
        </>
      }
    >
      {gated ? (
        <ProfileRequiredCard role="FARMER" missingFields={serverGate ?? gate.missingFields} onNavigate={close} />
      ) : (
        <>
      <PayoutsNotice onNavigate={close} />
      <form ref={formRef} onSubmit={submit} onKeyDown={onKeyDown} noValidate className="grid gap-5 px-5 py-5">
        <PhotosPicker value={f.photos} onChange={(v) => set("photos", v)} />

        <Field label="Name" required error={errors.name}>
          <input value={f.name} onChange={(e) => set("name", e.target.value)} placeholder="Chantenay carrots" aria-invalid={!!errors.name} className={input(!!errors.name)} />
        </Field>

        <div className="grid grid-cols-2 gap-3">
          <Field label="Price" required error={errors.price} hint="Per unit, in pounds">
            <div className="relative">
              <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-app-faint">£</span>
              <input inputMode="decimal" value={f.price} onChange={(e) => set("price", e.target.value.replace(/[^\d.]/g, ""))} placeholder="1.60" aria-invalid={!!errors.price} className={cn(input(!!errors.price), "num pl-7")} />
            </div>
          </Field>
          <Field label="In stock" required error={errors.quantityAvailable} hint="Units you can sell now">
            <input inputMode="numeric" value={f.quantityAvailable} onChange={(e) => set("quantityAvailable", e.target.value.replace(/\D/g, ""))} placeholder="40" aria-invalid={!!errors.quantityAvailable} className={cn(input(!!errors.quantityAvailable), "num")} />
          </Field>
        </div>

        <Field label="Category">
          <div role="radiogroup" aria-label="Category" className="flex flex-wrap gap-1.5">
            {PRODUCT_CATEGORIES.map((c) => (
              <button
                type="button"
                role="radio"
                aria-checked={f.category === c}
                key={c}
                onClick={() => set("category", c)}
                className={cn(
                  "h-7 rounded-full px-3 text-ui-sm font-medium transition-[background-color,color,box-shadow,transform] duration-150 active:scale-[0.96]",
                  f.category === c ? "bg-app-primary text-app-on-primary" : "text-app-muted shadow-[0_0_0_1px_var(--a-line-strong)] hover:bg-app-hover hover:text-app-text",
                )}
              >
                {c}
              </button>
            ))}
          </div>
        </Field>

        {FEATURES.surplusDeals && (
          <div className="-mb-3 flex gap-1" role="radiogroup" aria-label="Date type">
            {(
              [
                ["BEST_BEFORE", "Best before"],
                ["USE_BY", "Use by"],
              ] as const
            ).map(([v, label]) => (
              <button key={v} type="button" role="radio" aria-checked={f.dateType === v} onClick={() => set("dateType", v)} className={cn("h-7 rounded-full px-2.5 text-ui-sm font-medium transition-colors", f.dateType === v ? "bg-app-active text-app-text" : "text-app-faint hover:text-app-muted")}>
                {label}
              </button>
            ))}
          </div>
        )}
        <Field
          label={f.dateType === "USE_BY" ? "Use by" : "Best before"}
          hint={bb !== null && bb < 7 ? undefined : "Buyers see this on the listing"}
          note={
            bb !== null && bb < 7 ? (
              <span className="flex items-center gap-1.5 text-app-amber">
                <Warning weight="fill" className="size-3.5" />
                {bb < 0 ? "That date has passed." : bb === 0 ? "Best before today." : `Only ${bb} day${bb === 1 ? "" : "s"} left. Consider flagging it as surplus.`}
              </span>
            ) : undefined
          }
        >
          <input type="date" value={f.bestBeforeDate} onChange={(e) => set("bestBeforeDate", e.target.value)} className={cn(input(false), "num")} />
        </Field>

        <Field label="Tags" hint="Press Enter to add, like ‘Bunched’ or ‘Per kg’">
          <TagInput value={f.tags} onChange={(v) => set("tags", v)} />
        </Field>

        {FEATURES.allergens && (
          <AllergenPicker required={false} value={f.allergens} onChange={(v) => set("allergens", v)} intro="Needed for anything made or prepacked: cheese, eggs, honey, baking. Fresh fruit and veg usually have none." />
        )}

        <Field label="Description">
          <textarea value={f.description} onChange={(e) => set("description", e.target.value)} rows={3} placeholder="How it's grown, how it's sold, anything a buyer should know." className={cn(input(false), "h-auto resize-none py-2")} />
        </Field>

        <Field label="Pickup address">
          <input value={f.pickupAddress} onChange={(e) => set("pickupAddress", e.target.value)} className={input(false)} />
        </Field>
        <button type="submit" hidden />
      </form>
      <p className="px-5 pb-5 text-ui-sm text-app-faint">
        Press <Kbd>{modKey()}</Kbd> <Kbd>↵</Kbd> to save from any field.
      </p>
        </>
      )}
    </Sheet>
  );
}

export const input = (invalid: boolean) =>
  cn(
    "h-9 w-full rounded-[7px] bg-app-panel px-3 text-app-text outline-none transition-shadow duration-150 placeholder:text-app-faint",
    invalid
      ? "shadow-[0_0_0_1px_var(--a-red),0_0_0_4px_var(--a-red-soft)]"
      : "shadow-[0_0_0_1px_var(--a-line-strong)] hover:shadow-[0_0_0_1px_var(--a-faint)] focus:shadow-[0_0_0_1px_var(--a-accent),0_0_0_4px_var(--a-accent-soft)]",
  );

export function Field({ label, required, hint, note, error, children }: { label: string; required?: boolean; hint?: string; note?: ReactNode; error?: string; children: ReactNode }) {
  return (
    // content-start: beside a taller field with an error, this one keeps its input at the top.
    <label className="grid content-start gap-1.5">
      <span className="font-medium">
        {label}
        {required && <span className="text-app-faint"> *</span>}
      </span>
      {children}
      {error ? <span className="text-ui-sm text-app-red">{error}</span> : note ? <span className="text-ui-sm">{note}</span> : hint ? <span className="text-ui-sm text-app-faint">{hint}</span> : null}
    </label>
  );
}

function TagInput({ value, onChange }: { value: string[]; onChange: (v: string[]) => void }) {
  const [draft, setDraft] = useState("");
  const add = () => {
    const t = draft.trim();
    if (t && !value.includes(t)) onChange([...value, t]);
    setDraft("");
  };
  return (
    <div className="flex min-h-9 flex-wrap items-center gap-1.5 rounded-[7px] bg-app-panel px-1.5 py-1 shadow-[0_0_0_1px_var(--a-line-strong)] focus-within:shadow-[0_0_0_1px_var(--a-accent),0_0_0_4px_var(--a-accent-soft)]">
      {value.map((t) => (
        <span key={t} className="inline-flex h-6 items-center gap-1 rounded-[5px] bg-app-hover pl-2 pr-1 text-ui-sm">
          {t}
          <button type="button" aria-label={`Remove ${t}`} onClick={() => onChange(value.filter((x) => x !== t))} className="grid size-4 place-items-center rounded text-app-faint hover:text-app-text">
            <X className="size-3" />
          </button>
        </span>
      ))}
      <input
        value={draft}
        onChange={(e) => setDraft(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === ",") {
            e.preventDefault();
            add();
          } else if (e.key === "Backspace" && !draft && value.length) onChange(value.slice(0, -1));
        }}
        onBlur={add}
        className="h-6 min-w-[8ch] flex-1 bg-transparent px-1 outline-none placeholder:text-app-faint"
        placeholder={value.length ? "" : "Add a tag"}
      />
    </div>
  );
}

const MAX_PHOTOS = 8;

/** Up to 8 photos. The first is the cover buyers see in the marketplace; any photo can be made the cover. */
export function PhotosPicker({ value, onChange }: { value: string[]; onChange: (v: string[]) => void }) {
  const ref = useRef<HTMLInputElement>(null);
  const add = (files: FileList | null) => {
    if (!files) return;
    const urls = Array.from(files)
      .filter((f) => f.type.startsWith("image/"))
      .map((f) => {
        const url = URL.createObjectURL(f);
        pickedFiles.set(url, f);
        return url;
      });
    onChange([...value, ...urls].slice(0, MAX_PHOTOS));
  };
  return (
    <div
      className="grid gap-2"
      onDragOver={(e) => e.preventDefault()}
      onDrop={(e) => {
        e.preventDefault();
        add(e.dataTransfer.files);
      }}
    >
      <div className="flex items-baseline justify-between">
        <p className="font-medium">Photos</p>
        <p className="num text-ui-sm text-app-faint">
          {value.length} / {MAX_PHOTOS}
        </p>
      </div>
      <p className="-mt-1 text-ui-sm text-app-faint">The first photo is the cover. Add close-ups, the crate and the field. Drag files here or click to add.</p>
      <ul className="mt-1 grid grid-cols-4 gap-2">
        {value.map((src, i) => (
          <li key={src + i} className="group relative aspect-square overflow-hidden rounded-xl bg-app-hover shadow-[inset_0_0_0_1px_var(--a-line)]">
            <Image src={src} alt={`Photo ${i + 1}`} fill sizes="96px" unoptimized={src.startsWith("blob:")} className={/-cut\.|blob:/.test(src) ? "object-contain p-1.5" : "object-cover"} />
            {i === 0 && <span className="absolute left-1.5 top-1.5 rounded-full bg-black/60 px-1.5 py-0.5 text-[10px] font-semibold text-white backdrop-blur">Cover</span>}
            <div className="absolute inset-x-1 bottom-1 flex justify-between gap-1 opacity-0 transition-opacity duration-150 group-focus-within:opacity-100 group-hover:opacity-100 [@media(hover:none)]:opacity-100">
              {i > 0 ? (
                <button type="button" onClick={() => onChange([src, ...value.filter((_, k) => k !== i)])} className="rounded-md bg-black/60 px-1.5 py-0.5 text-[10px] font-medium text-white backdrop-blur hover:bg-black/80">
                  Make cover
                </button>
              ) : (
                <span />
              )}
              <button type="button" aria-label={`Remove photo ${i + 1}`} onClick={() => onChange(value.filter((_, k) => k !== i))} className="grid size-5 place-items-center rounded-md bg-black/60 text-white backdrop-blur hover:bg-black/80">
                <X weight="bold" className="size-3" />
              </button>
            </div>
          </li>
        ))}
        {value.length < MAX_PHOTOS && (
          <li>
            <button
              type="button"
              onClick={() => ref.current?.click()}
              className="group grid aspect-square w-full place-items-center rounded-xl text-app-faint shadow-[inset_0_0_0_1.5px_var(--a-line-strong)] [box-shadow:inset_0_0_0_1.5px_var(--a-line-strong)] transition-colors hover:bg-app-hover hover:text-app-muted"
              aria-label="Add photos"
            >
              <span className="grid justify-items-center gap-1">
                <ImageSquare className="size-5" />
                <span className="text-[11px] font-medium">Add</span>
              </span>
            </button>
          </li>
        )}
      </ul>
      <input ref={ref} type="file" accept="image/*" multiple hidden onChange={(e) => (add(e.target.files), (e.target.value = ""))} />
    </div>
  );
}
