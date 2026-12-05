"use client";

import Link from "next/link";
import { useState } from "react";
import { toast } from "sonner";
import { Lifebuoy } from "@phosphor-icons/react/dist/ssr";
import { useReportOrderIssueMutation } from "@/lib/api/farmnomad";
import { useUploadImageMutation } from "@/lib/api/cropScan.api";
import { apiError } from "@/lib/api/errors";
import { FEATURES } from "@/lib/features";
import type { Order, OrderIssueReason } from "@/lib/types/api";
import { SUPPORT_EMAIL } from "@/components/site/LegalPage";
import { Sheet } from "@/components/app/Sheet";
import { Field, input } from "@/components/app/ProductSheet";
import { PhotoInput } from "@/components/app/PhotoInput";
import { Button, orderRef } from "@/components/app/ui";
import { cn } from "@/lib/cn";

const REASONS: [OrderIssueReason, string][] = [
  ["DAMAGED", "Damaged"],
  ["NOT_FRESH", "Not fresh or spoiled"],
  ["MISSING", "Something missing"],
  ["WRONG_ITEM", "Wrong item"],
  ["NOT_DELIVERED", "Never arrived"],
  ["OTHER", "Something else"],
];
const WINDOW_HOURS = 48;
const LATE_HOURS = 24;

/** When a buyer may report: within 48 hours of delivery, or a day after it should have come. */
export function canReport(o: Order, now = Date.now()) {
  if (o.donationId || o.paymentStatus !== "PAID") return false;
  const since = (iso?: string | null) => (iso ? (now - new Date(iso).getTime()) / 3_600_000 : 0);
  if (o.status === "DELIVERED") return since(o.deliveredAt ?? o.updatedAt) <= WINDOW_HOURS;
  return (o.status === "ASSIGNED" || o.status === "IN_TRANSIT") && since(o.updatedAt ?? o.createdAt) >= LATE_HOURS;
}

/** "Report a problem": what went wrong, a photo, and what would put it right. */
export function ReportProblem({ order }: { order: Order }) {
  const [open, setOpen] = useState(false);
  const [reason, setReason] = useState<OrderIssueReason | null>(order.status === "DELIVERED" ? null : "NOT_DELIVERED");
  const [details, setDetails] = useState("");
  const [photo, setPhoto] = useState<File | null>(null);
  const [wants, setWants] = useState<"REFUND" | "REPLACEMENT">("REFUND");
  const [tried, setTried] = useState(false);
  const [upload, up] = useUploadImageMutation();
  const [report, r] = useReportOrderIssueMutation();

  if (order.issue)
    return (
      <p className="mt-6 flex items-start gap-2.5 rounded-xl bg-app-hover px-4 py-3 text-ui-sm">
        <Lifebuoy className="mt-0.5 size-4 shrink-0 text-app-muted" />
        <span>
          <span className="font-medium">{order.issue.status === "RESOLVED" ? "Problem resolved." : "Problem reported."}</span>{" "}
          {order.issue.status === "RESOLVED" ? (order.issue.resolution ?? "We've sorted it. Thanks for telling us.") : "We're looking into it and will message you, usually within a day."}
        </span>
      </p>
    );
  if (!canReport(order)) return null;

  // Until the server takes reports, send buyers to the farm, or to us by email.
  if (!FEATURES.orderIssues)
    return (
      <p className="mt-6 text-ui-sm text-app-muted">
        Something wrong?{" "}
        {order.farmerId ? (
          <Link href={`/messages?to=${order.farmerId}&name=${encodeURIComponent(order.farmerName ?? "")}`} className="font-medium text-app-text underline underline-offset-2">
            Message the farm
          </Link>
        ) : null}
        {order.farmerId ? " or " : ""}
        <a href={`mailto:${SUPPORT_EMAIL}?subject=${encodeURIComponent(`Problem with order ${orderRef(order.id)}`)}`} className="font-medium text-app-text underline underline-offset-2">
          email us
        </a>{" "}
        within 48 hours.
      </p>
    );

  const needsPhoto = reason === "DAMAGED" || reason === "NOT_FRESH" || reason === "WRONG_ITEM";
  const errors = {
    reason: !reason ? "Choose what went wrong." : undefined,
    details: reason === "OTHER" && !details.trim() ? "Tell us what happened." : undefined,
    photo: needsPhoto && !photo ? "Add a photo, so we can sort it quickly." : undefined,
  };

  async function send() {
    setTried(true);
    if (Object.values(errors).some(Boolean) || !reason) return;
    try {
      const photoUrl = photo ? (await upload(photo).unwrap()).url : undefined;
      await report({ id: order.id, reason, details: details.trim() || undefined, photoUrl, resolution: reason === "NOT_DELIVERED" ? "REFUND" : wants }).unwrap();
      toast.success("Thanks, we've got it", { description: "We'll look into it and message you, usually within a day." });
      setOpen(false);
    } catch (e) {
      toast.error("Couldn't send that", { description: apiError(e, "Try again in a moment.") });
    }
  }

  const chip = (on: boolean) => cn("h-8 rounded-full px-3 text-ui-sm font-medium transition-colors", on ? "bg-app-primary text-app-on-primary" : "text-app-muted shadow-[inset_0_0_0_1px_var(--a-line-strong)] hover:bg-app-hover");

  return (
    <>
      <Button className="mt-6" onClick={() => setOpen(true)}>
        <Lifebuoy className="size-4" /> Report a problem
      </Button>
      <Sheet
        open={open}
        onClose={() => setOpen(false)}
        width={480}
        title="Report a problem"
        subtitle={`${orderRef(order.id)} · ${order.productName}`}
        footer={
          <>
            <Button variant="ghost" onClick={() => setOpen(false)}>
              Cancel
            </Button>
            <Button variant="primary" disabled={up.isLoading || r.isLoading} onClick={send}>
              {up.isLoading ? "Uploading photo…" : r.isLoading ? "Sending…" : "Send report"}
            </Button>
          </>
        }
      >
        <div className="grid gap-5 px-5 py-5">
          <div className="grid gap-2" role="radiogroup" aria-label="What went wrong">
            <p className="font-medium">What went wrong?</p>
            <div className="flex flex-wrap gap-1.5">
              {REASONS.filter(([k]) => order.status === "DELIVERED" || k === "NOT_DELIVERED").map(([k, label]) => (
                <button key={k} type="button" role="radio" aria-checked={reason === k} onClick={() => setReason(k)} className={chip(reason === k)}>
                  {label}
                </button>
              ))}
            </div>
            {tried && errors.reason && <p className="text-ui-sm text-app-red">{errors.reason}</p>}
          </div>
          <Field label="Details" required={reason === "OTHER"} error={tried ? errors.details : undefined} hint="Which items, and anything else that helps.">
            <textarea value={details} onChange={(e) => setDetails(e.target.value)} rows={3} maxLength={500} className={cn(input(tried && !!errors.details), "h-auto resize-none py-2")} />
          </Field>
          {reason !== "NOT_DELIVERED" && (
            <div className="grid gap-2">
              <p className="font-medium">
                Photo {needsPhoto && <span className="text-app-faint">*</span>}
              </p>
              <PhotoInput value={photo} onChange={setPhoto} />
              {tried && errors.photo && <p className="text-ui-sm text-app-red">{errors.photo}</p>}
            </div>
          )}
          {reason !== "NOT_DELIVERED" && (
            <div className="grid gap-2" role="radiogroup" aria-label="What would put it right">
              <p className="font-medium">What would put it right?</p>
              <div className="flex gap-1.5">
                <button type="button" role="radio" aria-checked={wants === "REFUND"} onClick={() => setWants("REFUND")} className={chip(wants === "REFUND")}>
                  A refund
                </button>
                <button type="button" role="radio" aria-checked={wants === "REPLACEMENT"} onClick={() => setWants("REPLACEMENT")} className={chip(wants === "REPLACEMENT")}>
                  A replacement
                </button>
              </div>
            </div>
          )}
          {reason === "NOT_DELIVERED" && <p className="rounded-xl bg-app-hover px-4 py-3 text-ui-sm text-app-muted">If it doesn&apos;t turn up, you get everything back, delivery fee included.</p>}
        </div>
      </Sheet>
    </>
  );
}
