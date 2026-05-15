import { logger } from "@repo/logger";
import { Hono } from "hono";
import { health } from "./health/health";
import { initDatabase } from "./lib/database";
import { initSentry } from "./lib/sentry";
import { shutdownManager } from "./lib/shutdown";

async function bootstrap(): Promise<void> {
  // Initialize shutdown manager FIRST before anything else
  shutdownManager.listen();

  initSentry();

  // Initialize database connections (non-blocking on startup)
  await initDatabase();

  logger.info("Application started successfully");
}

bootstrap().catch((error) => {
  console.error("Failed to start application:", error);
  process.exit(1);
});

const app = new Hono();

app.get("/v1/health", async (c) => {
  const result = await health();
  return c.json(result, result.status as 200 | 503);
});

export default app;
