"use client";

import { useEffect } from "react";
import { reportError } from "@/lib/monitoring";

/** Last resort, when even the root layout fails. Plain HTML: nothing else can be trusted to load. */
export default function GlobalError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => reportError(error, "global"), [error]);
  return (
    <html lang="en-GB">
      <body style={{ fontFamily: "system-ui, sans-serif", display: "grid", placeItems: "center", minHeight: "100svh", margin: 0, background: "#F5F6F1", color: "#0F1D16" }}>
        <main style={{ maxWidth: 420, padding: 24, textAlign: "center" }}>
          <h1 style={{ fontSize: 24, fontWeight: 500 }}>FarmNomad hit a problem</h1>
          <p style={{ color: "#3F4D45" }}>We&apos;ve been told about it. Please try again in a moment.</p>
          <button onClick={reset} style={{ marginTop: 16, height: 40, padding: "0 20px", borderRadius: 999, border: 0, background: "#10251B", color: "#F5F6F1", fontSize: 15 }}>
            Try again
          </button>
        </main>
      </body>
    </html>
  );
}
