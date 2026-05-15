import * as Sentry from "@sentry/react";

export function initSentry(): void {
  const dsn = import.meta.env.VITE_SENTRY_DSN as string | undefined;
  const environment = (import.meta.env.VITE_APP_ENV as string) || "development";

  if (!dsn) {
    if (environment === "development") {
      console.warn("[Sentry] VITE_SENTRY_DSN not set — Sentry is disabled");
    }
    return;
  }

  Sentry.init({
    dsn,
    environment,
    tracesSampleRate: environment === "production" ? 0.2 : 1.0,
    enabled: true,
  });
}

export const captureException = Sentry.captureException;
export const captureMessage = Sentry.captureMessage;
