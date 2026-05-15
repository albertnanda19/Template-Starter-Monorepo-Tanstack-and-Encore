import type { DatabaseAdapter, DatabaseHealth } from "@repo/database";
import { ConnectionError } from "@repo/database";
import { logger } from "@repo/logger";
import mysql from "mysql2/promise";
import { drizzle, type MySql2Database } from "drizzle-orm/mysql2";
import type { MySQLAdapterConfig } from "./config";
import { buildMySQLConfig } from "./config";

export class MySQLAdapter implements DatabaseAdapter {
  readonly name: string;
  readonly type = "mysql";

  private pool: mysql.Pool | null = null;
  private db: MySql2Database | null = null;
  private connected = false;

  constructor(
    name: string,
    private readonly config: MySQLAdapterConfig,
  ) {
    this.name = name;
  }

  async connect(): Promise<void> {
    try {
      this.pool = mysql.createPool(buildMySQLConfig(this.config));
      this.db = drizzle(this.pool);
      this.connected = true;

      logger.info(`[MySQLAdapter] "${this.name}" connected successfully`);
    } catch (err) {
      this.connected = false;
      throw new ConnectionError(this.name, err);
    }
  }

  async disconnect(): Promise<void> {
    if (this.pool) {
      try {
        await this.pool.end();
      } catch (err) {
        logger.error(
          { err },
          `[MySQLAdapter] Error during disconnect "${this.name}"`,
        );
      }
    }
    this.connected = false;
    this.pool = null;
    this.db = null;
    logger.info(`[MySQLAdapter] "${this.name}" disconnected`);
  }

  async healthCheck(): Promise<DatabaseHealth> {
    const start = Date.now();

    try {
      if (!this.pool) {
        return {
          name: this.name,
          type: this.type,
          status: "disconnected",
          checkedAt: new Date(),
        };
      }

      const conn = await this.pool.getConnection();
      await conn.execute("SELECT 1");
      conn.release();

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

  getClient<T = mysql.Pool>(): T {
    if (!this.pool) {
      throw new ConnectionError(
        this.name,
        new Error("Not connected. Call connect() first."),
      );
    }
    return this.pool as T;
  }

  getDrizzle(): MySql2Database {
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
