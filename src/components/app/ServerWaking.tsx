"use client";

import { AnimatePresence, motion } from "motion/react";
import { CircleNotch } from "@phosphor-icons/react/dist/ssr";
import { useServerSlow } from "@/lib/api/serverStatus";

/** Shown while any request is slow, so a waking server never looks like an empty account. */
export function ServerWaking() {
  const slow = useServerSlow();
  return (
    <AnimatePresence>
      {slow && (
        <motion.div
          role="status"
          initial={{ opacity: 0, y: -6 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -6 }}
          transition={{ duration: 0.18 }}
          className="pointer-events-none fixed inset-x-0 top-14 z-[70] flex justify-center px-4"
        >
          <p className="flex items-center gap-2 rounded-full bg-app-panel px-3.5 py-2 text-ui-sm text-app-muted shadow-pop">
            <CircleNotch className="size-4 animate-spin text-app-accent motion-reduce:animate-none" />
            Waking up FarmNomad. The first load of the day can take up to a minute. You&apos;re still signed in.
          </p>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
