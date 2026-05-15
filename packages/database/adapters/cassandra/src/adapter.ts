import type { DatabaseAdapter, DatabaseHealth } from "@repo/database";
import { ConnectionError } from "@repo/database";
import { logger } from "@repo/logger";
import cassandra from "cassandra-driver";
import type { CassandraAdapterConfig } from "./config";
import { buildCassandraConfig } from "./config";

export class CassandraAdapter implements DatabaseAdapter {
  readonly name: string;
  readonly type = "cassandra";

  private client: cassandra.Client | null = null;
  private connected = false;

  constructor(
    name: string,
    private readonly config: CassandraAdapterConfig,
  ) {
    this.name = name;
  }

  async connect(): Promise<void> {
    try {
      this.client = new cassandra.Client(
        buildCassandraConfig(this.config) as cassandra.ClientOptions,
      );
      await this.client.connect();
      this.connected = true;

      logger.info(
        `[CassandraAdapter] "${this.name}" connected successfully`,
      );
    } catch (err) {
      this.connected = false;
      throw new ConnectionError(this.name, err);
    }
  }

  async disconnect(): Promise<void> {
    if (this.client) {
      try {
        await this.client.shutdown();
      } catch (err) {
        logger.error(
          { err },
          `[CassandraAdapter] Error during disconnect "${this.name}"`,
        );
      }
    }
    this.connected = false;
    this.client = null;
    logger.info(`[CassandraAdapter] "${this.name}" disconnected`);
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

      await this.client.execute("SELECT now() FROM system.local");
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

  getClient<T = cassandra.Client>(): T {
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

  // ── Helper Methods ──────────────────────────────

  async execute(
    query: string,
    params?: unknown[],
  ): Promise<cassandra.types.ResultSet> {
    const client = this.getClient();
    return client.execute(query, params, { prepare: true });
  }

  async batch(
    queries: Array<{ query: string; params?: unknown[] }>,
  ): Promise<void> {
    const client = this.getClient();
    const batchQueries = queries.map((q) => ({
      query: q.query,
      params: q.params,
    }));
    await client.batch(batchQueries, { prepare: true });
  }
}
