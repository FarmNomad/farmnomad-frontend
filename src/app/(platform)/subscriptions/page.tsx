"use client";

import Link from "next/link";
import { toast } from "sonner";
import { ArrowsClockwise } from "@phosphor-icons/react/dist/ssr";
import { useMySubscriptionsQuery, useSkipSubscriptionMutation, useUpdateSubscriptionMutation } from "@/lib/api/farmnomad";
import { apiError } from "@/lib/api/errors";
import type { Subscription } from "@/lib/types/api";
import { WINDOWS } from "@/lib/slots";
import { PageHeader } from "@/components/app/PageHeader";
import { LoadError } from "@/components/app/states";
import { Button, EmptyState, Pill, Skeleton, gbp } from "@/components/app/ui";

const when = (s: Subscription) => {
  const w = WINDOWS.find(([k]) => k === s.deliveryWindow)?.[1].toLowerCase();
  const day = s.dayOfWeek.charAt(0) + s.dayOfWeek.slice(1, 3).toLowerCase();
  return `${s.frequency === "WEEKLY" ? "Every" : "Every other"} ${day}${w ? `, ${w}` : ""}`;
};

/** A buyer's regular deliveries: see what's next, skip one, pause or cancel. */
export default function SubscriptionsPage() {
  const { data, isLoading, isError, refetch } = useMySubscriptionsQuery();
  const live = (data ?? []).filter((s) => s.status !== "CANCELLED");
  return (
    <div className="mx-auto max-w-[760px] pb-16">
      <PageHeader title="Subscriptions" description="Regular deliveries from your farms. Skip, pause or cancel any time." />
      <div className="px-4 md:px-8">
        {isLoading ? (
          <Skeleton className="h-28 w-full rounded-xl" />
        ) : isError && !data ? (
          <LoadError what="your subscriptions" onRetry={refetch} />
        ) : !live.length ? (
          <div className="rounded-xl shadow-[0_0_0_1px_var(--a-line)]">
            <EmptyState
              icon={<ArrowsClockwise className="size-5" />}
              title="No regular deliveries yet"
              body="On any product, choose ‘Get it every week’ and it arrives on the day you pick."
              action={
                <Link href="/marketplace">
                  <Button variant="primary">Browse the marketplace</Button>
                </Link>
              }
            />
          </div>
        ) : (
          <ul className="grid gap-3">
            {live.map((s) => (
              <Row key={s.id} s={s} />
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}

function Row({ s }: { s: Subscription }) {
  const [update, u] = useUpdateSubscriptionMutation();
  const [skip, k] = useSkipSubscriptionMutation();
  const paused = s.status === "PAUSED";
  const act = async (fn: () => Promise<unknown>, done: string) => {
    try {
      await fn();
      toast.success(done);
    } catch (e) {
      toast.error("That didn't work", { description: apiError(e, "Try again in a moment.") });
    }
  };
  return (
    <li className="rounded-xl p-4 shadow-[0_0_0_1px_var(--a-line)]">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <Link href={`/marketplace/${s.productId}`} className="font-medium hover:underline">
            {s.quantity} × {s.productName}
          </Link>
          <p className="text-ui-sm text-app-faint">{s.farmerName}</p>
          <p className="mt-1 text-ui-sm">{when(s)}</p>
          {!paused && s.nextDeliveryDate && (
            <p className="text-ui-sm text-app-muted">
              Next: {new Date(`${s.nextDeliveryDate}T12:00:00`).toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "short" })}
              {s.pricePence != null && <span className="num"> · {gbp((s.pricePence * s.quantity) / 100)}</span>}
            </p>
          )}
        </div>
        <Pill tone={paused ? "amber" : "green"}>{paused ? "Paused" : "Active"}</Pill>
      </div>
      <div className="mt-3 flex flex-wrap gap-2">
        {!paused && (
          <Button size="sm" disabled={k.isLoading} onClick={() => act(() => skip(s.id).unwrap(), "Next delivery skipped")}>
            Skip next
          </Button>
        )}
        <Button size="sm" disabled={u.isLoading} onClick={() => act(() => update({ id: s.id, status: paused ? "ACTIVE" : "PAUSED" }).unwrap(), paused ? "Subscription resumed" : "Subscription paused")}>
          {paused ? "Resume" : "Pause"}
        </Button>
        <Button size="sm" variant="ghost" disabled={u.isLoading} onClick={() => act(() => update({ id: s.id, status: "CANCELLED" }).unwrap(), "Subscription cancelled")}>
          Cancel
        </Button>
      </div>
    </li>
  );
}
