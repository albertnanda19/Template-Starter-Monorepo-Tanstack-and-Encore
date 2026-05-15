import { migrate } from "drizzle-orm/postgres-js/migrator";
import { logger } from "@repo/logger";
import type { PostgresAdapter } from "../adapter";

export async function runMigrations(
  adapter: PostgresAdapter,
  migrationsFolder: string,
): Promise<void> {
  const db = adapter.getDrizzle();

  logger.info(
    `[PostgresAdapter] Running migrations from "${migrationsFolder}"...`,
  );

  try {
    await migrate(db, { migrationsFolder });
    logger.info("[PostgresAdapter] Migrations completed successfully");
  } catch (err) {
    logger.error({ err }, "[PostgresAdapter] Migration failed");
    throw err;
  }
}
