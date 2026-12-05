import type { Donation, Order } from "@/lib/types/api";
import { loadOf } from "@/lib/jobs";

/**
 * Impact, estimated from what's on FarmNomad. Published factors, kept here so they're easy to check
 * and change:
 * - a meal is about 420 g of food (WRAP's figure, used by UK food redistribution);
 * - each kg of food kept from waste avoids about 2.5 kg CO2e (a cautious figure for fresh produce;
 *   WRAP's all-food average is higher).
 * Weights come from what the farmer packed, otherwise from the listing ("2kg bag", "Per kg"),
 * otherwise 1 kg a unit. Always shown as an estimate.
 */
export const KG_PER_MEAL = 0.42;
export const CO2E_PER_KG = 2.5;
const FALLBACK_KG = 1;

export type Impact = { kg: number; meals: number; co2e: number; orders: number; farms: number };

const orderKg = (o: Order) => o.weightKg ?? loadOf(o).kg ?? o.quantity * FALLBACK_KG;
const counted = (o: Order) => o.status !== "CANCELLED" && o.paymentStatus !== "REFUNDED";

function total(kg: number, orders: number, farms: number): Impact {
  const round = Math.round(kg * 10) / 10;
  return { kg: round, meals: Math.floor(kg / KG_PER_MEAL), co2e: Math.round(kg * CO2E_PER_KG), orders, farms };
}

/** Food rescued: donated, plus surplus sold rather than wasted. */
export function rescued({ orders = [], donations = [] }: { orders?: Order[]; donations?: Donation[] }): Impact {
  const given = donations.filter((d) => d.status === "CLAIMED" || d.status === "IN_DELIVERY" || d.status === "DELIVERED");
  const surplusSold = orders.filter((o) => counted(o) && !o.donationId && o.productTags?.some((t) => /surplus/i.test(t)));
  const kg = given.reduce((s, d) => s + d.quantity * FALLBACK_KG, 0) + surplusSold.reduce((s, o) => s + orderKg(o), 0);
  const farms = new Set([...given.map((d) => d.farmerId), ...surplusSold.map((o) => o.farmerId)].filter(Boolean)).size;
  return total(kg, given.length + surplusSold.length, farms);
}

/** Food bought direct from local farms. */
export function boughtLocal(orders: Order[] = []): Impact {
  const mine = orders.filter((o) => counted(o) && o.status === "DELIVERED");
  return total(
    mine.reduce((s, o) => s + orderKg(o), 0),
    mine.length,
    new Set(mine.map((o) => o.farmerId ?? o.farmerName)).size,
  );
}
