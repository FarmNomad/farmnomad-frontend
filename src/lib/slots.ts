/**
 * Delivery slots: a day and a window. Farms pack in batches for a day, which is also what makes
 * trips worth grouping. The earliest day is tomorrow, so there's time to pick and pack.
 */
export type DeliveryWindow = "MORNING" | "AFTERNOON" | "EVENING";

export const WINDOWS: [DeliveryWindow, string, string][] = [
  ["MORNING", "Morning", "9am–12pm"],
  ["AFTERNOON", "Afternoon", "12–5pm"],
  ["EVENING", "Evening", "5–8pm"],
];

const pad = (n: number) => String(n).padStart(2, "0");
/** A date as YYYY-MM-DD in local (UK) time, the way the API stores a delivery day. */
export const isoDay = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;

/** The next `count` delivery days, starting tomorrow. No deliveries on Sundays. */
export function deliveryDays(count = 6, now = new Date()) {
  const out: string[] = [];
  const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1);
  while (out.length < count) {
    if (d.getDay() !== 0) out.push(isoDay(d));
    d.setDate(d.getDate() + 1);
  }
  return out;
}

const day = (iso: string) => new Date(`${iso}T12:00:00`);
export const dayLabel = (iso: string, now = new Date()) => {
  const tomorrow = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1);
  if (iso === isoDay(tomorrow)) return "Tomorrow";
  return day(iso).toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short" });
};

/** "Tue 9 Dec, morning (9am–12pm)", or null when the order has no slot. */
export function slotText(o: { deliveryDate?: string | null; deliveryWindow?: DeliveryWindow | null }) {
  if (!o.deliveryDate) return null;
  const w = WINDOWS.find(([k]) => k === o.deliveryWindow);
  const d = day(o.deliveryDate).toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short" });
  return w ? `${d}, ${w[1].toLowerCase()} (${w[2]})` : d;
}
