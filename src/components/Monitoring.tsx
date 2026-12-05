"use client";

import { useEffect } from "react";
import { startMonitoring } from "@/lib/monitoring";

/** Starts error monitoring once the page is up. Renders nothing. */
export function Monitoring() {
  useEffect(() => {
    const t = setTimeout(startMonitoring, 2000);
    return () => clearTimeout(t);
  }, []);
  return null;
}
