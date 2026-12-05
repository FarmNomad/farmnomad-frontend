"use client";

import { useEffect } from "react";
import { WarningCircle } from "@phosphor-icons/react/dist/ssr";
import { reportError } from "@/lib/monitoring";
import { Button, EmptyState } from "@/components/app/ui";

/** A screen that crashed: say so plainly, report it, and offer a way back. */
export default function PlatformError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => reportError(error, "platform"), [error]);
  return (
    <div className="mx-auto max-w-[640px] px-4 py-16">
      <EmptyState
        icon={<WarningCircle className="size-5" />}
        title="Something went wrong on this page"
        body="We've been told about it. Try again, or go back and carry on: nothing you saved is lost."
        action={
          <div className="flex gap-2">
            <Button variant="primary" onClick={reset}>
              Try again
            </Button>
            <Button onClick={() => window.history.back()}>Go back</Button>
          </div>
        }
      />
    </div>
  );
}
