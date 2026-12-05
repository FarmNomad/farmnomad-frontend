"use client";

import { BellRinging } from "@phosphor-icons/react/dist/ssr";
import { askForNotifications, useNotificationPermission } from "@/lib/hooks/useOrderAlerts";
import { Button } from "@/components/app/ui";

/** Lets a buyer allow system notifications for order updates. The browser asks once. */
export function OrderAlertsSetting() {
  const permission = useNotificationPermission();
  return (
    <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl p-5 shadow-[0_0_0_1px_var(--a-line)]">
      <div className="max-w-prose">
        <p className="flex items-center gap-2 font-medium">
          <BellRinging className="size-4 text-app-muted" /> Order alerts
        </p>
        <p className="text-app-faint">
          {permission === "granted"
            ? "On. We'll tell you when an order is collected, on its way and delivered, even with FarmNomad in the background."
            : permission === "denied"
              ? "Blocked in your browser settings. Allow notifications for this site to turn them on."
              : permission === "unsupported"
                ? "This browser can't show notifications. You'll still see updates while FarmNomad is open."
                : "Get a notification when an order is collected, on its way and delivered."}
        </p>
      </div>
      {permission === "default" && <Button onClick={() => askForNotifications()}>Turn on alerts</Button>}
    </div>
  );
}
