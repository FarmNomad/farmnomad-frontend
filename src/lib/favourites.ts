"use client";

import { useSyncExternalStore } from "react";

/**
 * Farms a buyer follows, by farmer id. Kept on this device for now, as a convenience: following a
 * farm sorts its produce first and flags its new surplus. When the server stores follows
 * (GET/PUT /users/me/favourite-farms), move this behind the API so they follow the buyer around
 * and can drive "your farm posted surplus" notifications.
 */
const KEY = "fn_fav_farms";
const listeners = new Set<() => void>();
let cache: { raw: string | null; ids: number[] } = { raw: null, ids: [] };

function read(): number[] {
  let raw: string | null = null;
  try {
    raw = localStorage.getItem(KEY);
  } catch {}
  if (raw === cache.raw) return cache.ids; // the same array each time, as useSyncExternalStore needs
  let ids: number[] = [];
  try {
    const v = JSON.parse(raw ?? "[]");
    if (Array.isArray(v)) ids = v.filter((x): x is number => typeof x === "number");
  } catch {}
  cache = { raw, ids };
  return ids;
}
const EMPTY: number[] = [];

export function useFavouriteFarms() {
  const ids = useSyncExternalStore(
    (l) => {
      listeners.add(l);
      return () => listeners.delete(l);
    },
    read,
    () => EMPTY,
  );
  const toggle = (id: number) => {
    const next = ids.includes(id) ? ids.filter((x) => x !== id) : [...ids, id];
    try {
      localStorage.setItem(KEY, JSON.stringify(next));
    } catch {}
    listeners.forEach((l) => l());
  };
  return { ids, has: (id?: number) => id != null && ids.includes(id), toggle };
}
