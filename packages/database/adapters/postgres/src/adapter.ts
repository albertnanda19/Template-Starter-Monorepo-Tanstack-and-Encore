import type { DatabaseAdapter, DatabaseHealth } from "@repo/database";
import { ConnectionError } from "@repo/database";
import { logger } from "@repo/logger";
import postgres from "postgres";
import { drizzle, type PostgresJsDatabase } from "drizzle-orm/postgres-js";
import { buildConnectionString } from "./config";
import type { PostgresAdapterConfig } from "./config";

export class PostgresAdapter implements DatabaseAdapter {
  readonly name: string;
  readonly type = "postgresql";

  private client: postgres.Sql | null = null;
  private db: PostgresJsDatabase | null = null;
  private connected = false;

  constructor(
    name: string,
    private readonly config: PostgresAdapterConfig,
  ) {
    this.name = name;
  }

  async connect(): Promise<void> {
    try {
      this.client = postgres(buildConnectionString(this.config), {
        max: this.config.maxConnections ?? 10,
        idle_timeout: this.config.idleTimeout
          ? Math.floor(this.config.idleTimeout / 1000)
          : undefined,
        connect_timeout: this.config.connectionTimeout
          ? Math.floor(this.config.connectionTimeout / 1000)
          : undefined,
        ssl: this.config.ssl ? true : false,
      });

      this.db = drizzle(this.client);
      this.connected = true;

      logger.info(`[PostgresAdapter] "${this.name}" connected successfully`);
    } catch (err) {
      this.connected = false;
      throw new ConnectionError(this.name, err);
    }
  }

  async disconnect(): Promise<void> {
    if (this.client) {
      try {
        await this.client.end();
      } catch (err) {
        logger.error(
          { err },
          `[PostgresAdapter] Error during disconnect "${this.name}"`,
        );
      }
    }
    this.connected = false;
    this.client = null;
    this.db = null;
    logger.info(`[PostgresAdapter] "${this.name}" disconnected`);
  }

  async healthCheck(): Promise<DatabaseHealth> {
    const start = Date.now();

    try {
      if (!this.client) {
        return {
          name: this.name,
          type: this.type,
          status: "disconnected",
          checkedAt: new Date(),
        };
      }

      await this.client`SELECT 1`;
      const latency = Date.now() - start;

      return {
        name: this.name,
        type: this.type,
        status: "connected",
        latency,
        checkedAt: new Date(),
      };
    } catch (err) {
      return {
        name: this.name,
        type: this.type,
        status: "error",
        error: err instanceof Error ? err.message : String(err),
        checkedAt: new Date(),
      };
    }
  }

  getClient<T = postgres.Sql>(): T {
    if (!this.client) {
      throw new ConnectionError(
        this.name,
        new Error("Not connected. Call connect() first."),
      );
    }
    return this.client as T;
  }

  getDrizzle(): PostgresJsDatabase {
    if (!this.db) {
      throw new ConnectionError(
        this.name,
        new Error("Not connected. Call connect() first."),
      );
    }
    return this.db;
  }

  isConnected(): boolean {
    return this.connected;
  }
}
