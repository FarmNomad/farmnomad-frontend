"use client";

import { useEffect, useState } from "react";
import { lookupPostcode, type Place } from "@/lib/api/weather.api";

const POSTCODE = /\b([A-Z]{1,2}\d[A-Z\d]?)\s*(\d[A-Z]{2})\b/gi;
// Roads run about this much longer than a straight line in the UK.
const ROAD_FACTOR = 1.3;
const EARTH_MILES = 3958.8;

/** The last postcode in an address, or null. */
export function postcodeIn(address?: string | null) {
  const found = [...(address ?? "").matchAll(POSTCODE)].pop();
  return found ? `${found[1]} ${found[2]}`.toUpperCase() : null;
}

// One lookup per postcode for the visit. Only the postcode is sent, never the name or street.
const places = new Map<string, Promise<Place>>();
function place(postcode: string) {
  let found = places.get(postcode);
  if (!found) {
    found = lookupPostcode(postcode);
    places.set(postcode, found);
    found.catch(() => places.delete(postcode));
  }
  return found;
}

export function roadMiles(a: Place, b: Place) {
  const rad = (deg: number) => (deg * Math.PI) / 180;
  const h = Math.sin(rad(b.lat - a.lat) / 2) ** 2 + Math.cos(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.sin(rad(b.lon - a.lon) / 2) ** 2;
  return 2 * EARTH_MILES * Math.asin(Math.sqrt(h)) * ROAD_FACTOR;
}

/**
 * Rough road miles from one postcode to the postcode in each address, keyed by that postcode.
 * Missing while it's being worked out, or when a postcode can't be found.
 */
export function useMilesFrom(origin: string | null | undefined, addresses: (string | null | undefined)[]) {
  const from = origin && /^[A-Z]{1,2}\d[A-Z\d]?\s*\d[A-Z]{2}$/i.test(origin.trim()) ? origin.trim().toUpperCase().replace(/^(.+?)\s*(\d[A-Z]{2})$/, "$1 $2") : null;
  const targets = [...new Set(addresses.map(postcodeIn).filter((x): x is string => !!x))].sort();
  const key = from ? `${from}|${targets.join(",")}` : "";
  const [found, setFound] = useState<{ key: string; miles: Map<string, number>; failed: boolean }>();

  useEffect(() => {
    if (!from) return;
    let live = true;
    place(from).then(
      async (a) => {
        const miles = new Map<string, number>();
        await Promise.all(targets.map((t) => place(t).then((b) => miles.set(t, roadMiles(a, b)), () => undefined)));
        if (live) setFound({ key, miles, failed: false });
      },
      () => live && setFound({ key, miles: new Map(), failed: true }),
    );
    return () => {
      live = false;
    };
  }, [key]); // eslint-disable-line react-hooks/exhaustive-deps

  const current = found?.key === key ? found : undefined;
  return {
    /** Miles to the postcode in this address, if known. */
    milesTo: (address?: string | null) => {
      const pc = postcodeIn(address);
      return pc ? current?.miles.get(pc) : undefined;
    },
    ready: !from || !!current,
    /** The starting postcode couldn't be found. */
    badOrigin: !!current?.failed,
  };
}

/**
 * Rough road miles from pickup to drop-off: undefined while working it out, null when it can't be.
 * An estimate for choosing jobs. Never price a delivery from it: that belongs on the server.
 */
export function useJobMiles(pickup?: string | null, dropOff?: string | null): number | null | undefined {
  const from = postcodeIn(pickup);
  const to = postcodeIn(dropOff);
  const key = from && to ? `${from}>${to}` : null;
  const [found, setFound] = useState<{ key: string; miles: number | null }>();

  useEffect(() => {
    if (!from || !to) return;
    let live = true;
    const done = (miles: number | null) => live && setFound({ key: `${from}>${to}`, miles });
    Promise.all([place(from), place(to)]).then(
      ([a, b]) => done(roadMiles(a, b)),
      () => done(null),
    );
    return () => {
      live = false;
    };
  }, [from, to]);

  if (!key) return null;
  return found?.key === key ? found.miles : undefined;
}
