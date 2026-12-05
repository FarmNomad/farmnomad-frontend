"use client";

/**
 * Error monitoring with Sentry, only when NEXT_PUBLIC_SENTRY_DSN is set. The SDK loads after the
 * page does, so it never slows the first paint. Without a DSN, errors only go to the console.
 * Personal data is kept out: no IP addresses, no cookies, no request bodies, and emails and
 * tokens are scrubbed from messages.
 */
const DSN = process.env.NEXT_PUBLIC_SENTRY_DSN;
type SentryLike = typeof import("@sentry/browser");
let sentry: Promise<SentryLike | null> | null = null;

const SCRUB = [/[\w.+-]+@[\w-]+\.[\w.]+/g, /Bearer\s+[\w.-]+/gi, /eyJ[\w-]+\.[\w-]+\.[\w-]+/g];
const scrub = (s?: string) => SCRUB.reduce((t, re) => t?.replace(re, "[removed]"), s);

export function startMonitoring() {
  if (!DSN || sentry) return;
  sentry = import("@sentry/browser")
    .then((S) => {
      S.init({
        dsn: DSN,
        environment: process.env.NODE_ENV,
        tracesSampleRate: 0,
        beforeSend(event) {
          event.message = scrub(event.message);
          event.exception?.values?.forEach((v) => (v.value = scrub(v.value)));
          if (event.request) {
            delete event.request.cookies;
            delete event.request.data;
            if (event.request.url) event.request.url = event.request.url.split("?")[0];
          }
          delete event.user;
          return event;
        },
      });
      return S;
    })
    .catch(() => null);
}

/** Report an error that was caught and shown to the user, so it isn't lost. */
export function reportError(error: unknown, where?: string) {
  if (process.env.NODE_ENV !== "production") console.error(where ?? "error", error);
  if (!DSN) return;
  startMonitoring();
  sentry?.then((S) => S?.captureException(error, where ? { tags: { where } } : undefined));
}
