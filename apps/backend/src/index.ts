import { Hono } from "hono";
import { health } from "./health/health";
import { initSentry } from "./lib/sentry";
import { initDatabase } from "./lib/database";

initSentry();

// Initialize database connections (non-blocking on startup)
initDatabase().catch((err) => {
  console.error("[App] Failed to initialize database connections:", err);
});

const app = new Hono();

app.get("/v1/health", async (c) => {
  const result = await health();
  return c.json(result, result.status as 200 | 503);
});

export default app;
