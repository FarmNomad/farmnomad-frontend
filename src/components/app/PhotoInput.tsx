"use client";

import { useEffect, useRef, useState } from "react";
import { Camera, X } from "@phosphor-icons/react/dist/ssr";
import { cn } from "@/lib/cn";

/**
 * One photo, from the camera on a phone or a file on a computer. Holds the File until the form
 * uploads it, and shows a preview.
 */
export function PhotoInput({ value, onChange, label = "Add a photo", className }: { value: File | null; onChange: (f: File | null) => void; label?: string; className?: string }) {
  const pick = useRef<HTMLInputElement>(null);
  const [preview, setPreview] = useState<string | null>(null);
  useEffect(() => {
    if (!value) return;
    const url = URL.createObjectURL(value);
    setPreview(url); // eslint-disable-line react-hooks/set-state-in-effect -- mirrors an object URL that must be revoked
    return () => URL.revokeObjectURL(url);
  }, [value]);

  return (
    <div className={cn("flex items-center gap-3", className)}>
      {value && preview ? (
        <span className="relative size-20 overflow-hidden rounded-xl shadow-[0_0_0_1px_var(--a-line)]">
          {/* eslint-disable-next-line @next/next/no-img-element -- a local blob preview */}
          <img src={preview} alt="Chosen photo" className="size-full object-cover" />
          <button type="button" onClick={() => onChange(null)} aria-label="Remove photo" className="absolute right-1 top-1 grid size-6 place-items-center rounded-full bg-black/60 text-white">
            <X className="size-3.5" />
          </button>
        </span>
      ) : (
        <button type="button" onClick={() => pick.current?.click()} className="flex h-20 items-center gap-2 rounded-xl px-4 text-app-muted shadow-[inset_0_0_0_1px_var(--a-line-strong)] transition-colors hover:bg-app-hover hover:text-app-text">
          <Camera className="size-5" /> {label}
        </button>
      )}
      <input
        ref={pick}
        type="file"
        accept="image/*"
        capture="environment"
        hidden
        onChange={(e) => {
          const f = e.target.files?.[0];
          if (f) onChange(f);
          e.target.value = "";
        }}
      />
    </div>
  );
}
