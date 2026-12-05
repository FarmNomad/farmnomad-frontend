import type { Order } from "@/lib/types/api";
import type { DriverProfile } from "@/lib/types/profile";
import { FEATURES } from "@/lib/features";

/**
 * Orders that leave the same farm for the same address travel together: one pickup, one drop-off.
 * The server should group them as one delivery; until it does, the app groups what it's given.
 */
const norm = (s?: string | null) => (s ?? "").toLowerCase().replace(/[^a-z0-9]/g, "");
export const tripKey = (o: Order) => {
  const from = norm(o.pickupAddress);
  const to = norm(o.deliveryAddress);
  return from && to ? `${o.farmerId ?? o.farmerName ?? ""}|${from}|${to}` : null;
};

/** Groups a list into trips, keeping the list's order. A trip of one is a normal job. */
export function groupTrips(orders: Order[]): Order[][] {
  const trips = new Map<string, Order[]>();
  const out: Order[][] = [];
  for (const o of orders) {
    const key = tripKey(o);
    const trip = key ? trips.get(key) : undefined;
    if (trip) trip.push(o);
    else {
      const fresh = [o];
      if (key) trips.set(key, fresh);
      out.push(fresh);
    }
  }
  return out;
}

/** The other orders in the list that share this one's trip. */
export const sameTrip = (o: Order, all: Order[]) => {
  const key = tripKey(o);
  return key ? all.filter((x) => x.id !== o.id && tripKey(x) === key) : [];
};

/** The farmer has said what's in the box, so the order is ready to collect. */
export const isPacked = (o: Order) => o.packageCount != null && o.packageCount > 0;

/**
 * Splits waiting orders into jobs a driver can take and orders still being packed. A trip waits until
 * every order in it is packed, so one driver collects the lot. Until farmers can record packing
 * (FEATURES.packingDetails), nothing can be marked packed, so every order counts as ready.
 */
export function readyJobs(orders: Order[]) {
  if (!FEATURES.packingDetails) return { ready: orders, packing: [] as Order[] };
  const ready: Order[] = [];
  const packing: Order[] = [];
  for (const o of orders) (isPacked(o) && sameTrip(o, orders).every(isPacked) ? ready : packing).push(o);
  return { ready, packing };
}

export type Load = { boxes?: number; kg?: number; estimated: boolean; chilled: boolean; /** Orders in a trip with no weight at all. */ unweighed?: number };

/** Weight of one unit, read from wording like "Per kg", "2kg bag" or "500 g punnet". */
function unitKg(words: string[]) {
  for (const w of words) {
    const m = /(\d+(?:\.\d+)?)\s*(kg|g)\b/i.exec(w);
    if (m) return m[2].toLowerCase() === "g" ? Number(m[1]) / 1000 : Number(m[1]);
    if (/\bper\s*kg\b|\bkg\b/i.test(w)) return 1;
  }
  return undefined;
}

const CHILLED = new Set(["Dairy", "Meat", "Fish", "Eggs"]);

/** What the farmer said they packed, or an estimate from the listing when they haven't. */
export function loadOf(o: Order): Load {
  const chilled = o.chilled ?? CHILLED.has(o.productCategory ?? "");
  if (o.packageCount || o.weightKg) return { boxes: o.packageCount ?? undefined, kg: o.weightKg ?? undefined, estimated: false, chilled };
  const each = unitKg([...(o.productTags ?? []), o.productName ?? ""]);
  return { kg: each ? Math.round(each * o.quantity * 10) / 10 : undefined, estimated: true, chilled };
}

export function sumLoads(loads: Load[]): Load {
  // Boxes only add up when every order says; weight adds what's known and counts the rest.
  const boxes = loads.every((l) => l.boxes != null) ? loads.reduce((s, l) => s + (l.boxes ?? 0), 0) : undefined;
  const weighed = loads.filter((l) => l.kg != null);
  const kg = weighed.length ? Math.round(weighed.reduce((s, l) => s + (l.kg ?? 0), 0) * 10) / 10 : undefined;
  const unweighed = loads.length - weighed.length;
  return { boxes, kg, estimated: loads.some((l) => l.estimated), chilled: loads.some((l) => l.chilled), unweighed: kg !== undefined && unweighed ? unweighed : undefined };
}

export function loadText(l: Load) {
  const weight = l.kg ? `${l.estimated ? "about " : ""}${l.kg} kg${l.unweighed ? `, plus ${l.unweighed} item${l.unweighed === 1 ? "" : "s"} not weighed` : ""}` : null;
  const parts = [l.boxes ? `${l.boxes} box${l.boxes === 1 ? "" : "es"}` : null, weight].filter(Boolean) as string[];
  const text = parts.length ? parts.join(" · ") : "Size not given";
  const size = text[0].toUpperCase() + text.slice(1);
  return l.chilled ? `${size} · keep chilled` : size;
}

const SMALL = new Set(["BICYCLE", "MOTORCYCLE"]);
const COLD = new Set(["REFRIGERATED_VAN"]);

/**
 * Reasons this vehicle may not suit the load. Advice only: the server makes the final call, and an
 * estimate can be wrong either way.
 */
export function fitIssues(l: Load, v?: DriverProfile | null): string[] {
  if (!v) return [];
  const out: string[] = [];
  if (l.kg && v.capacityKg && l.kg > v.capacityKg) out.push(`${l.estimated ? "About " : ""}${l.kg} kg, over your ${v.capacityKg} kg limit`);
  if (l.chilled && !v.refrigerated && !COLD.has(v.vehicleType)) out.push("Needs a chilled vehicle");
  if (SMALL.has(v.vehicleType) && (l.boxes ?? 0) > 2) out.push(`${l.boxes} boxes may not fit a ${v.vehicleType === "BICYCLE" ? "bike" : "motorbike"}`);
  return out;
}
