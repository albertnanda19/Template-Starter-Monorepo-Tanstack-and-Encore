import type { DatabaseAdapter, DatabaseHealth } from "../types/index";
import { ConnectionError } from "../errors/index";

export class ConnectionManager {
  private adapters: Map<string, DatabaseAdapter> = new Map();
  private static instance: ConnectionManager;

  private constructor() {}

  static getInstance(): ConnectionManager {
    if (!ConnectionManager.instance) {
      ConnectionManager.instance = new ConnectionManager();
    }
    return ConnectionManager.instance;
  }

  register(name: string, adapter: DatabaseAdapter): void {
    if (this.adapters.has(name)) {
      throw new Error(`Adapter "${name}" is already registered`);
    }
    this.adapters.set(name, adapter);
    console.info(`[ConnectionManager] Adapter "${name}" registered successfully`);
  }

  get<T extends DatabaseAdapter>(name: string): T {
    const adapter = this.adapters.get(name);
    if (!adapter) {
      throw new ConnectionError(name, new Error(`No adapter found for "${name}"`));
    }
    return adapter as T;
  }

  has(name: string): boolean {
    return this.adapters.has(name);
  }

  getAll(): Map<string, DatabaseAdapter> {
    return new Map(this.adapters);
  }

  async connectAll(): Promise<void> {
    let successCount = 0;
    let failCount = 0;

    for (const [name, adapter] of this.adapters) {
      try {
        await adapter.connect();
        successCount++;
        console.info(`[ConnectionManager] "${name}" connected`);
      } catch (err) {
        failCount++;
        console.error(`[ConnectionManager] Failed to connect "${name}":`, err);
      }
    }

    console.info(
      `[ConnectionManager] Connection summary: ${successCount} succeeded, ${failCount} failed`,
    );
  }

  async disconnectAll(): Promise<void> {
    for (const [name, adapter] of this.adapters) {
      try {
        await adapter.disconnect();
        console.info(`[ConnectionManager] "${name}" disconnected`);
      } catch (err) {
        console.error(`[ConnectionManager] Failed to disconnect "${name}":`, err);
      }
    }
  }

  async healthCheckAll(): Promise<DatabaseHealth[]> {
    const results: DatabaseHealth[] = [];

    for (const [name, adapter] of this.adapters) {
      try {
        const health = await adapter.healthCheck();
        results.push(health);
      } catch (err) {
        results.push({
          name,
          type: adapter.type,
          status: "error",
          error: err instanceof Error ? err.message : String(err),
          checkedAt: new Date(),
        });
      }
    }

    return results;
  }

  async shutdown(): Promise<void> {
    await this.disconnectAll();
    console.info("[ConnectionManager] All connections closed");
  }
}

export const connectionManager = ConnectionManager.getInstance();
