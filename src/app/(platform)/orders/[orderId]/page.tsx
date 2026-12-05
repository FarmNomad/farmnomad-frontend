"use client";

import Image from "@/components/app/AppImage";
import Link from "next/link";
import { useParams } from "next/navigation";
import { ArrowClockwise, ArrowLeft, ChatsCircle, MapPin, Receipt } from "@phosphor-icons/react/dist/ssr";
import { useGetOrderQuery, useOrderProductQuery, useMeQuery } from "@/lib/api/farmnomad";
import { ORDER_FLOW, paymentFor, statusMeta } from "@/components/app/orderMeta";
import { DeliveryCodeCard } from "@/components/app/delivery/DeliveryCode";
import { useCart } from "@/components/app/shop/useCart";
import { Avatar, Button, EmptyState, Pill, Skeleton, gbp, orderRef, relDay, time } from "@/components/app/ui";
import { cn } from "@/lib/cn";
import { slotText } from "@/lib/slots";
import { ReportProblem } from "@/components/app/shop/ReportProblem";

const copy: Record<string, string> = {
  PENDING: "The farm is packing your order.",
  ASSIGNED: "A local driver is collecting it from the farm.",
  IN_TRANSIT: "On the way to you now.",
  DELIVERED: "Delivered to your door.",
  CANCELLED: "This order was cancelled.",
};

/** Order tracking (spec §7.9): header, product, driver, OrderTimeline PENDING → ASSIGNED → IN_TRANSIT → DELIVERED. */
export default function OrderDetailPage() {
  const { orderId } = useParams<{ orderId: string }>();
  const { data: o, isLoading, isError } = useGetOrderQuery(Number(orderId));
  const { data: p } = useOrderProductQuery(o?.productId ?? 0, { skip: !o });
  const { data: me } = useMeQuery();
  const { addToCart } = useCart();

  if (isLoading)
    return (
      <div className="mx-auto grid max-w-[760px] gap-4 px-4 py-8 md:px-8">
        <Skeleton className="h-8 w-1/2" />
        <Skeleton className="h-40 w-full rounded-xl" />
      </div>
    );
  if (isError || !o)
    return <EmptyState icon={<Receipt className="size-5" />} title="Order not found" body="It may belong to another account." action={<Link href="/orders"><Button>My orders</Button></Link>} />;

  const m = statusMeta[o.status];
  const step = ORDER_FLOW.indexOf(o.status);
  // Buyers can talk to the farm about their order. A farmer viewing their own sale needs no link to themselves.
  const farmId = me && (o.farmerId ?? p?.farmerId) !== me.id ? (o.farmerId ?? p?.farmerId) : undefined;

  return (
    <div className="mx-auto max-w-[760px] px-4 pb-16 md:px-8">
      <div className="pt-5">
        <Link href="/orders" className="inline-flex items-center gap-1.5 text-app-muted transition-colors hover:text-app-text">
          <ArrowLeft className="size-4" /> {me?.role === "CUSTOMER" ? "My orders" : me?.role === "KITCHEN" ? "Ingredient orders" : me?.role === "ORGANISATION" ? "Deliveries" : "Orders"}
        </Link>
      </div>

      <div className="mt-4 flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="num text-app-faint">{orderRef(o.id)} · placed {relDay(o.createdAt).toLowerCase()} at {time(o.createdAt)}</p>
          <h1 className="mt-1 font-display text-[28px] font-medium tracking-[-0.03em]">{m.label}</h1>
          <p className="text-app-muted">{copy[o.status]}</p>
          {slotText(o) && o.status !== "DELIVERED" && o.status !== "CANCELLED" && <p className="mt-1 text-ui-sm font-medium">Arriving {slotText(o)}</p>}
        </div>
        <Pill tone={paymentFor(o).tone}>{paymentFor(o).label}</Pill>
      </div>

      {/* Timeline */}
      {o.status !== "CANCELLED" && (
        <section aria-label="Progress" className="mt-6 rounded-xl p-5 shadow-[0_0_0_1px_var(--a-line)]">
          <ol className="grid grid-cols-4 gap-2">
            {ORDER_FLOW.map((s, i) => {
              const done = i <= step;
              const sm = statusMeta[s];
              return (
                <li key={s} className="grid gap-2.5">
                  <span className="relative h-1.5 overflow-hidden rounded-full bg-app-hover">
                    <span className={cn("absolute inset-y-0 left-0 rounded-full bg-app-accent transition-[width] duration-700 ease-out", done ? "w-full" : "w-0")} />
                    {i === step && o.status !== "DELIVERED" && <span className="absolute inset-0 animate-pulse rounded-full bg-app-accent/40 motion-reduce:animate-none" />}
                  </span>
                  <span className={cn("flex items-center gap-1.5 text-ui-sm", done ? "font-medium text-app-text" : "text-app-faint")}>
                    <sm.icon weight={done ? "fill" : "regular"} className={cn("hidden size-3.5 sm:block", done && sm.color)} />
                    {sm.short}
                  </span>
                </li>
              );
            })}
          </ol>
        </section>
      )}

      {o.deliveryCode && me?.id === o.customerId && (o.status === "ASSIGNED" || o.status === "IN_TRANSIT") && <DeliveryCodeCard code={o.deliveryCode} />}

      <section className="mt-4 flex items-center gap-4 rounded-xl p-4 shadow-[0_0_0_1px_var(--a-line)]" aria-label="Item">
        <Link href={`/marketplace/${o.productId}`} className="grid size-16 shrink-0 place-items-center rounded-xl bg-app-hover">
          {p?.coverImageUrl && <Image src={p.coverImageUrl} alt="" width={96} height={96} className="size-14 object-contain" />}
        </Link>
        <div className="min-w-0 flex-1">
          <Link href={`/marketplace/${o.productId}`} className="block truncate font-medium hover:underline">{o.productName}</Link>
          <p className="truncate text-ui-sm text-app-faint">{o.farmerName}</p>
          <p className="num mt-0.5 text-app-muted">{o.donationId ? `${o.quantity} donated` : `${o.quantity} × ${o.unitPrice != null ? gbp(o.unitPrice) : "–"}`}</p>
        </div>
        {!o.donationId && o.total != null && <p className="num font-display text-[20px] font-medium tracking-[-0.02em]">{gbp(o.total)}</p>}
      </section>

      <div className="mt-4 grid gap-4 sm:grid-cols-2">
        <section className="rounded-xl p-4 shadow-[0_0_0_1px_var(--a-line)]" aria-label="Driver">
          <p className="text-ui-sm text-app-faint">Driver</p>
          {o.driverName ? (
            <div className="mt-2 flex items-center gap-3">
              <Avatar name={o.driverName} className="size-9 text-[12px]" />
              <div className="min-w-0 flex-1">
                <p className="font-medium">{o.driverName}</p>
                <p className="text-ui-sm text-app-faint">Local FarmNomad driver</p>
              </div>
              <Link href={`/messages?to=${o.driverId}&name=${encodeURIComponent(o.driverName ?? "")}`} aria-label={`Message ${o.driverName}`} className="grid size-8 place-items-center rounded-full text-app-muted shadow-[0_0_0_1px_var(--a-line-strong)] transition-colors hover:bg-app-hover hover:text-app-text">
                <ChatsCircle className="size-4" />
              </Link>
            </div>
          ) : (
            <p className="mt-2 text-app-muted">{o.status === "CANCELLED" ? "Not needed" : "We'll assign one once the farm has packed your order."}</p>
          )}
        </section>
        {farmId && (
          <section className="rounded-xl p-4 shadow-[0_0_0_1px_var(--a-line)]" aria-label="Farm">
            <p className="text-ui-sm text-app-faint">From</p>
            <div className="mt-2 flex items-center gap-3">
              <Avatar name={o.farmerName ?? "Farm"} className="size-9 text-[12px]" />
              <div className="min-w-0 flex-1">
                <p className="truncate font-medium">{o.farmerName ?? "The farm"}</p>
                <p className="text-ui-sm text-app-faint">Questions about the produce</p>
              </div>
              <Link href={`/messages?to=${farmId}&name=${encodeURIComponent(o.farmerName ?? "")}`} aria-label={`Message ${o.farmerName ?? "the farm"}`} className="grid size-8 place-items-center rounded-full text-app-muted shadow-[0_0_0_1px_var(--a-line-strong)] transition-colors hover:bg-app-hover hover:text-app-text">
                <ChatsCircle className="size-4" />
              </Link>
            </div>
          </section>
        )}
        <section className="rounded-xl p-4 shadow-[0_0_0_1px_var(--a-line)]" aria-label="Delivery address">
          <p className="text-ui-sm text-app-faint">Delivering to</p>
          <p className="mt-2 flex items-start gap-2">
            <MapPin className="mt-0.5 size-4 shrink-0 text-app-muted" />
            <span>{o.deliveryAddress || (me ? [me.address, me.city, me.postcode].filter(Boolean).join(", ") : "–")}</span>
          </p>
        </section>
      </div>

      {o.deliveryPhotoUrl && (
        <section className="mt-4 overflow-hidden rounded-xl shadow-[0_0_0_1px_var(--a-line)]" aria-label="Delivery photo">
          <a href={o.deliveryPhotoUrl} target="_blank" rel="noreferrer" className="block">
            <Image src={o.deliveryPhotoUrl} alt="Where your order was left" width={760} height={420} className="h-56 w-full object-cover" />
          </a>
          <p className="px-4 py-3 text-ui-sm">
            <span className="font-medium">{o.deliveryLeftAt ?? "Delivered"}</span>
            {o.deliveredAt ? <span className="text-app-faint"> · {relDay(o.deliveredAt)} at {time(o.deliveredAt)}</span> : null}
            {o.deliveryNote && <span className="mt-0.5 block text-app-muted">“{o.deliveryNote}”</span>}
          </p>
        </section>
      )}

      {me?.id === o.customerId && <ReportProblem order={o} />}

      {p && p.quantityAvailable > 0 && (me?.role === "CUSTOMER" || me?.role === "KITCHEN") && (o.status === "DELIVERED" || o.status === "CANCELLED") && (
        <Button className="mt-6" onClick={() => addToCart(p, o.quantity)}>
          <ArrowClockwise className="size-4" /> Buy again
        </Button>
      )}
    </div>
  );
}
