"use client";

import { useEffect, useRef, useSyncExternalStore } from "react";
import { toast } from "sonner";
import { useMyOrdersQuery } from "@/lib/api/farmnomad";
import type { Order, OrderStatus } from "@/lib/types/api";
import { orderRef } from "@/components/app/ui";

/**
 * Tells a buyer when an order moves on: packed and collected, on the way, delivered. In the app
 * it's a toast; with the tab in the background, and permission given, a system notification.
 * Works from polling, so it needs no push server. Real push (when the app is closed) needs the
 * backend to send Web Push; see the backend list.
 */
const SAY: Partial<Record<OrderStatus, (o: Order) => [string, string]>> = {
  ASSIGNED: (o) => ["A driver has your order", `${o.productName} is being collected from ${o.farmerName ?? "the farm"}.`],
  IN_TRANSIT: (o) => ["On the way", `${o.productName} is out for delivery.`],
  DELIVERED: (o) => ["Delivered", `${o.productName} has arrived. Enjoy it!`],
  CANCELLED: (o) => ["Order cancelled", `${orderRef(o.id)} was cancelled. Any payment is refunded.`],
};

export function useOrderAlerts(enabled: boolean) {
  const { data } = useMyOrdersQuery(undefined, { skip: !enabled, pollingInterval: 30000, skipPollingIfUnfocused: false });
  const seen = useRef<Map<number, OrderStatus> | null>(null);

  useEffect(() => {
    if (!data) return;
    // The first load is the baseline: only changes after it are news.
    if (!seen.current) {
      seen.current = new Map(data.map((o) => [o.id, o.status]));
      return;
    }
    for (const o of data) {
      const before = seen.current.get(o.id);
      seen.current.set(o.id, o.status);
      if (!before || before === o.status) continue;
      const say = SAY[o.status]?.(o);
      if (!say) continue;
      const [title, body] = say;
      if (document.visibilityState === "hidden" && notificationsAllowed()) {
        try {
          const n = new Notification(title, { body, icon: "/logo-mark.svg", tag: `order-${o.id}` });
          n.onclick = () => {
            window.focus();
            window.location.assign(`/orders/${o.id}`);
          };
        } catch {}
      } else toast(title, { description: body, action: { label: "View", onClick: () => window.location.assign(`/orders/${o.id}`) } });
    }
  }, [data]);
}

const supported = () => typeof window !== "undefined" && "Notification" in window;
const notificationsAllowed = () => supported() && Notification.permission === "granted";

const listeners = new Set<() => void>();
/** The browser's permission for notifications: "default", "granted", "denied" or "unsupported". */
export function useNotificationPermission() {
  return useSyncExternalStore(
    (l) => {
      listeners.add(l);
      return () => listeners.delete(l);
    },
    () => (supported() ? Notification.permission : "unsupported"),
    () => "unsupported",
  );
}
export async function askForNotifications() {
  if (!supported()) return "unsupported";
  const p = await Notification.requestPermission();
  listeners.forEach((l) => l());
  return p;
}
