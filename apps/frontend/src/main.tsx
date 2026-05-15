/**
 * Sentry initialization + MSW initialization for browser development mode.
 * TanStack Start handles the app rendering internally via @tanstack/react-start.
 */

import { initSentry } from "./lib/sentry";
import { logVitalsToConsole } from "./lib/vitals";

initSentry();
logVitalsToConsole();

async function enableMocking() {
  if (import.meta.env.PROD) return;

  const { worker } = await import("./mocks/browser");
  return worker.start({
    onUnhandledRequest: "warn",
  });
}

enableMocking();
