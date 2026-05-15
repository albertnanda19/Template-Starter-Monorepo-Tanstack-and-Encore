import type { DatabaseAdapter, DatabaseHealth } from "@repo/database";
import { ConnectionError } from "@repo/database";
import { logger } from "@repo/logger";
import { MongoClient, type Db, type Document } from "mongodb";
import type { MongoAdapterConfig } from "./config";
import { buildMongoConfig } from "./config";

export class MongoAdapter implements DatabaseAdapter {
  readonly name: string;
  readonly type = "mongodb";

  private client: MongoClient | null = null;
  private db: Db | null = null;
  private connected = false;

  constructor(
    name: string,
    private readonly config: MongoAdapterConfig,
  ) {
    this.name = name;
  }

  async connect(): Promise<void> {
    try {
      this.client = new MongoClient(
        this.config.uri,
        buildMongoConfig(this.config),
      );

      await this.client.connect();
      this.db = this.client.db(this.config.database);
      this.connected = true;

      logger.info(`[MongoAdapter] "${this.name}" connected successfully`);
    } catch (err) {
      this.connected = false;
      throw new ConnectionError(this.name, err);
    }
  }

  async disconnect(): Promise<void> {
    if (this.client) {
      try {
        await this.client.close();
      } catch (err) {
        logger.error(
          { err },
          `[MongoAdapter] Error during disconnect "${this.name}"`,
        );
      }
    }
    this.connected = false;
    this.client = null;
    this.db = null;
    logger.info(`[MongoAdapter] "${this.name}" disconnected`);
  }

  async healthCheck(): Promise<DatabaseHealth> {
    const start = Date.now();

    try {
      if (!this.client || !this.db) {
        return {
          name: this.name,
          type: this.type,
          status: "disconnected",
          checkedAt: new Date(),
        };
      }

      await this.db.admin().ping();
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

  getClient<T = MongoClient>(): T {
    if (!this.client) {
      throw new ConnectionError(
        this.name,
        new Error("Not connected. Call connect() first."),
      );
    }
    return this.client as T;
  }

  getDb(): Db {
    if (!this.db) {
      throw new ConnectionError(
        this.name,
        new Error("Not connected. Call connect() first."),
      );
    }
    return this.db;
  }

  collection<T extends Document>(name: string) {
    const db = this.getDb();
    return db.collection<T>(name);
  }

  isConnected(): boolean {
    return this.connected;
  }
}
