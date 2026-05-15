import { connectionManager } from "@repo/database";
import { PostgresAdapter } from "@repo/database-postgres/adapter";
import { RedisAdapter } from "@repo/database-redis/adapter";
import { backendEnv } from "@repo/env/backend";
import { logger } from "@repo/logger";
import { shutdownManager } from "./shutdown";

export function setupDatabase(): void {
  // ── PostgreSQL ────────────────────────────────────
  const postgres = new PostgresAdapter("primary", {
    host: backendEnv.POSTGRES_HOST,
    port: backendEnv.POSTGRES_PORT,
    database: backendEnv.POSTGRES_DB,
    username: backendEnv.POSTGRES_USER,
    password: backendEnv.POSTGRES_PASSWORD,
    ssl: backendEnv.POSTGRES_SSL === "true",
  });

  connectionManager.register("primary", postgres);

  // ── Redis ─────────────────────────────────────────
  const redis = new RedisAdapter("cache", {
    host: backendEnv.REDIS_HOST,
    port: backendEnv.REDIS_PORT,
    password: backendEnv.REDIS_PASSWORD,
    keyPrefix: "app:",
  });

  connectionManager.register("cache", redis);

  logger.info("[Database] Adapters registered: primary (postgresql), cache (redis)");
}

export async function initDatabase(): Promise<void> {
  setupDatabase();
  await connectionManager.connectAll();
  registerDatabaseShutdown();
  logger.info("[Database] All connections initialized");
}

export function registerDatabaseShutdown(): void {
  shutdownManager.register({
    name: "DatabaseConnections",
    priority: 10,
    timeout: 10000,
    handler: async () => {
      await connectionManager.disconnectAll();
    },
  });
}

export { connectionManager };
