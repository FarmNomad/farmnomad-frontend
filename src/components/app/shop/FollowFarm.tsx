"use client";

import { toast } from "sonner";
import { Heart } from "@phosphor-icons/react/dist/ssr";
import { useFavouriteFarms } from "@/lib/favourites";
import { cn } from "@/lib/cn";

/** Follow or unfollow a farm. */
export function FollowFarm({ farmerId, name, className }: { farmerId: number; name?: string; className?: string }) {
  const fav = useFavouriteFarms();
  const on = fav.has(farmerId);
  return (
    <button
      type="button"
      aria-pressed={on}
      onClick={() => {
        fav.toggle(farmerId);
        if (!on) toast.success(`Following ${name ?? "this farm"}`, { description: "Their produce shows first, and their surplus deals are flagged for you." });
      }}
      className={cn(
        "inline-flex h-8 shrink-0 items-center gap-1.5 rounded-full px-3 text-ui-sm font-medium transition-[background-color,box-shadow,color] active:scale-[0.97]",
        on ? "bg-app-accent-soft text-app-accent" : "text-app-muted shadow-[inset_0_0_0_1px_var(--a-line-strong)] hover:bg-app-hover hover:text-app-text",
        className,
      )}
    >
      <Heart weight={on ? "fill" : "regular"} className="size-4" />
      {on ? "Following" : "Follow"}
    </button>
  );
}
