"use client";

import Link from "next/link";
import { useState } from "react";
import { toast } from "sonner";
import { ArrowRight, HandTap, Package, Warning } from "@phosphor-icons/react/dist/ssr";
import { useAssignOrderMutation, useGetMyProfileQuery, useUnassignedOrdersQuery } from "@/lib/api/farmnomad";
import { daysUntil, type Order } from "@/lib/types/api";
import type { DriverProfile } from "@/lib/types/profile";
import { fitIssues, groupTrips, loadOf, loadText, readyJobs, sumLoads } from "@/lib/jobs";
import { formatPence } from "@/lib/types/earnings";
import { apiError } from "@/lib/api/errors";
import { useProfileGate } from "@/lib/hooks/useProfileGate";
import { Button, orderRef } from "@/components/app/ui";
import { JobRow } from "./parts";

/** The signed-in driver's vehicle, for fit warnings. */
export function useMyVehicle() {
  const { data } = useGetMyProfileQuery();
  return data?.role === "DRIVER" ? ((data.profile as DriverProfile | null) ?? null) : null;
}

/** Waiting orders a driver can take now, and how many are still being packed at the farm. */
export function useOpenJobs() {
  const { data, isLoading } = useUnassignedOrdersQuery(undefined, { pollingInterval: 15000 });
  const { ready, packing } = readyJobs(data ?? []);
  return { open: data ? ready : undefined, packing: packing.length, isLoading };
}

/** Insurance running out, or out: a driver can't deliver uninsured, so say so before they try. */
export function InsuranceNotice() {
  const v = useMyVehicle();
  if (!v?.insuranceExpiry) return null;
  const d = daysUntil(v.insuranceExpiry);
  if (d > 14) return null;
  return (
    <Link href="/profile/vehicle" className={`mb-5 flex items-start gap-2.5 rounded-xl px-4 py-3 text-ui-sm ${d < 0 ? "bg-app-red-soft" : "bg-app-amber-soft"}`}>
      <Warning weight="fill" className={`mt-0.5 size-4 shrink-0 ${d < 0 ? "text-app-red" : "text-app-amber"}`} />
      <span>
        <span className="font-medium">{d < 0 ? "Your insurance has run out." : d === 0 ? "Your insurance runs out today." : `Your insurance runs out in ${d} day${d === 1 ? "" : "s"}.`}</span>{" "}
        {d < 0 ? "You can't deliver until you renew it. " : "Renew it to keep taking jobs. "}
        <span className="underline">Update your vehicle details</span>
      </span>
    </Link>
  );
}

/** Load and fit for one job, shown under it. */
export function LoadLine({ orders }: { orders: Order[] }) {
  const vehicle = useMyVehicle();
  const load = sumLoads(orders.map(loadOf));
  const issues = fitIssues(load, vehicle);
  return (
    <p className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-ui-sm">
      <span className="inline-flex items-center gap-1 text-app-muted">
        <Package className="size-3.5" /> {loadText(load)}
      </span>
      {issues.map((i) => (
        <span key={i} className="inline-flex items-center gap-1 text-app-amber">
          <Warning weight="fill" className="size-3.5" /> {i}
        </span>
      ))}
    </p>
  );
}

/** A list of jobs where orders sharing a pickup and drop-off become one trip. */
export function TripList({ orders, limit }: { orders: Order[]; limit?: number }) {
  const trips = groupTrips(orders).slice(0, limit);
  return (
    <>
      {trips.map((t) => (t.length === 1 ? <JobRow key={t[0].id} o={t[0]} /> : <TripRow key={t.map((o) => o.id).join("-")} orders={t} />))}
    </>
  );
}

/** Several orders, one pickup, one drop-off. Accepting takes them all. */
function TripRow({ orders }: { orders: Order[] }) {
  const [assign] = useAssignOrderMutation();
  const gate = useProfileGate();
  const [busy, setBusy] = useState(false);
  const first = orders[0];
  const fees = orders.map((o) => o.deliveryFeePence);
  const pay = fees.every((f) => f != null) ? (fees as number[]).reduce((s, f) => s + f, 0) : null;
  const open = orders.filter((o) => o.status === "PENDING" && !o.driverId);

  async function acceptAll() {
    if (gate.role === "DRIVER" && gate.needsProfile) return toast.error("Add your vehicle details first", { description: "Farms need to know what is collecting from them." });
    setBusy(true);
    const taken: string[] = [];
    let got = 0;
    // One at a time, so a refusal names the order it was about.
    for (const o of open) {
      try {
        await assign(o.id).unwrap();
        got++;
      } catch (e) {
        taken.push(`${orderRef(o.id)}: ${apiError(e, "couldn't be accepted")}`);
      }
    }
    setBusy(false);
    if (!taken.length) toast.success(`Trip accepted: ${got} orders`, { description: `One pickup at ${first.farmerName ?? "the farm"}, one drop-off.` });
    else toast.warning(`Accepted ${got} of ${open.length}`, { description: taken.join(" · ") });
  }

  return (
    <li className="relative border-b border-app-line px-4 py-4 last:border-0 md:px-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start">
        <div className="min-w-0 flex-1">
          <p className="font-medium">
            {orders.length} orders, one trip
          </p>
          <p className="mt-0.5 flex min-w-0 items-center gap-1.5 truncate text-ui-sm text-app-muted">
            <span className="truncate">{first.farmerName}</span>
            <ArrowRight className="size-3 shrink-0 text-app-faint" />
            <span className="truncate">{first.deliveryAddress?.split(",").slice(-1)[0]?.trim() ?? first.customerName}</span>
          </p>
          <ul className="mt-1.5 grid gap-0.5 text-ui-sm text-app-muted">
            {orders.map((o) => (
              <li key={o.id}>
                <Link href={`/jobs/${o.id}`} className="hover:underline">
                  <span className="num text-app-faint">{orderRef(o.id)}</span> · {o.quantity} × {o.productName}
                </Link>
              </li>
            ))}
          </ul>
          <p className="mt-1 text-ui-sm">
            <span className={pay ? "num text-app-text" : "text-app-faint"}>{pay == null ? "Pay not set" : pay > 0 ? `${formatPence(pay)} for the trip` : "No delivery fee"}</span>
          </p>
          <LoadLine orders={orders} />
        </div>
        {open.length > 0 && (
          <Button variant="primary" size="sm" disabled={busy} onClick={acceptAll} className="w-full sm:w-auto">
            <HandTap className="size-4" /> {busy ? "Accepting…" : `Accept all ${open.length}`}
          </Button>
        )}
      </div>
    </li>
  );
}
