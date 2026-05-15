import * as Sentry from "@sentry/node";

export function initSentry(): void {
  const dsn = process.env.SENTRY_DSN;
  const environment = process.env.NODE_ENV || "development";

  if (!dsn) {
    if (environment === "development") {
      console.warn("[Sentry] SENTRY_DSN not set — Sentry is disabled");
    }
    return;
  }

  Sentry.init({
    dsn,
    environment,
    tracesSampleRate: environment === "production" ? 0.1 : 1.0,
    enabled: true,
  });
}

export const captureException = Sentry.captureException;
export const captureMessage = Sentry.captureMessage;
