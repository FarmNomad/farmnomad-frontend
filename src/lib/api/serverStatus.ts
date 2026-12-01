"use client";

import { useSyncExternalStore } from "react";

/**
 * Whether the API is slow to answer right now, which on a sleeping free server means it's waking.
 * The session is kept throughout: signing someone out would only send them into the same wait.
 */
const SLOW_AFTER_MS = 6000;
const slow = new Set<number>();
const listeners = new Set<() => void>();
let next = 0;
const emit = () => listeners.forEach((l) => l());

/** Wraps a request: counts it as slow if it takes longer than a few seconds. */
export async function trackRequest<T>(run: () => Promise<T>): Promise<T> {
  const id = next++;
  const timer = setTimeout(() => {
    slow.add(id);
    emit();
  }, SLOW_AFTER_MS);
  try {
    return await run();
  } finally {
    clearTimeout(timer);
    if (slow.delete(id)) emit();
  }
}

export function useServerSlow() {
  return useSyncExternalStore(
    (l) => (listeners.add(l), () => listeners.delete(l)),
    () => slow.size > 0,
    () => false,
  );
}

let woken = false;
/**
 * Starts the server waking before the first real request: called when the login page or the app
 * opens, so typing a password overlaps the cold start. Any answer at all wakes it, so this sends
 * nothing and reads nothing.
 */
export function wakeServer(apiUrl: string) {
  if (woken || typeof window === "undefined") return;
  woken = true;
  fetch(`${apiUrl}/`, { mode: "no-cors", cache: "no-store", credentials: "omit" }).catch(() => {});
}
