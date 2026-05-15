import type { DatabaseAdapter, DatabaseHealth } from "@repo/database";
import { ConnectionError } from "@repo/database";
import { logger } from "@repo/logger";
import Redis from "ioredis";
import type { RedisAdapterConfig } from "./config";
import { buildRedisConfig } from "./config";

export class RedisAdapter implements DatabaseAdapter {
  readonly name: string;
  readonly type = "redis";

  private client: Redis | null = null;
  private connected = false;

  constructor(
    name: string,
    private readonly config: RedisAdapterConfig,
  ) {
    this.name = name;
  }

  async connect(): Promise<void> {
    try {
      this.client = new Redis(buildRedisConfig(this.config));

      await new Promise<void>((resolve, reject) => {
        if (!this.client) {
          reject(new Error("Failed to create Redis client"));
          return;
        }

        this.client.on("ready", () => {
          this.connected = true;
          logger.info(`[RedisAdapter] "${this.name}" connected successfully`);
          resolve();
        });

        this.client.on("error", (err) => {
          logger.error(
            { err },
            `[RedisAdapter] "${this.name}" connection error`,
          );
          reject(err);
        });

        this.client.on("close", () => {
          this.connected = false;
          logger.info(`[RedisAdapter] "${this.name}" connection closed`);
        });

        this.client.connect().catch(reject);
      });
    } catch (err) {
      this.connected = false;
      this.client = null;
      throw new ConnectionError(this.name, err);
    }
  }

  async disconnect(): Promise<void> {
    if (this.client) {
      try {
        await this.client.quit();
      } catch (err) {
        logger.error(
          { err },
          `[RedisAdapter] Error during disconnect "${this.name}"`,
        );
      }
    }
    this.connected = false;
    this.client = null;
    logger.info(`[RedisAdapter] "${this.name}" disconnected`);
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

      await this.client.ping();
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

  getClient<T = Redis>(): T {
    if (!this.client) {
      throw new ConnectionError(
        this.name,
        new Error("Not connected. Call connect() first."),
      );
    }
    return this.client as T;
  }

  isConnected(): boolean {
    return this.connected;
  }
}
