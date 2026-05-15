import type { DatabaseAdapter, DatabaseHealth } from "@repo/database";
import { ConnectionError } from "@repo/database";
import { logger } from "@repo/logger";
import { Client } from "@elastic/elasticsearch";
import type { ElasticsearchAdapterConfig } from "./config";
import { buildElasticsearchConfig } from "./config";

export class ElasticsearchAdapter implements DatabaseAdapter {
  readonly name: string;
  readonly type = "elasticsearch";

  private client: Client | null = null;
  private connected = false;

  constructor(
    name: string,
    private readonly config: ElasticsearchAdapterConfig,
  ) {
    this.name = name;
  }

  async connect(): Promise<void> {
    try {
      this.client = new Client(buildElasticsearchConfig(this.config));
      await this.client.ping();
      this.connected = true;

      logger.info(
        `[ElasticsearchAdapter] "${this.name}" connected successfully`,
      );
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
          `[ElasticsearchAdapter] Error during disconnect "${this.name}"`,
        );
      }
    }
    this.connected = false;
    this.client = null;
    logger.info(`[ElasticsearchAdapter] "${this.name}" disconnected`);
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

      const health = await this.client.cluster.health();
      const latency = Date.now() - start;

      const status =
        health.status === "green" || health.status === "yellow"
          ? "connected"
          : "error";

      return {
        name: this.name,
        type: this.type,
        status,
        latency,
        error:
          status === "error"
            ? `Cluster health is ${health.status}`
            : undefined,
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

  getClient<T = Client>(): T {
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

  async index<T>(
    indexName: string,
    document: T,
    id?: string,
  ): Promise<string> {
    const client = this.getClient();
    const result = await client.index({
      index: indexName,
      id,
      document,
      refresh: "wait_for",
    });
    return result._id;
  }

  async search<T>(indexName: string, query: unknown): Promise<T[]> {
    const client = this.getClient();
    const result = await client.search({
      index: indexName,
      ...(query as Record<string, unknown>),
    });
    return result.hits.hits.map((hit) => hit._source as T);
  }

  async deleteDoc(indexName: string, id: string): Promise<boolean> {
    const client = this.getClient();
    const result = await client.delete({
      index: indexName,
      id,
    });
    return result.result === "deleted";
  }

  async createIndex(
    indexName: string,
    mappings?: unknown,
  ): Promise<void> {
    const client = this.getClient();
    await client.indices.create({
      index: indexName,
      ...(mappings ? { mappings } : {}),
    });
  }

  async deleteIndex(indexName: string): Promise<void> {
    const client = this.getClient();
    await client.indices.delete({ index: indexName });
  }
}
