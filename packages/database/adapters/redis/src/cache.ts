import type { RedisAdapter } from "./adapter";

export class RedisCache {
  constructor(private readonly adapter: RedisAdapter) {}

  async get<T>(key: string): Promise<T | null> {
    const client = this.adapter.getClient();
    const value = await client.get(key);
    if (value === null) {
      return null;
    }
    return JSON.parse(value) as T;
  }

  async set<T>(key: string, value: T, ttlSeconds?: number): Promise<void> {
    const client = this.adapter.getClient();
    const serialized = JSON.stringify(value);

    if (ttlSeconds !== undefined) {
      await client.set(key, serialized, "EX", ttlSeconds);
    } else {
      await client.set(key, serialized);
    }
  }

  async delete(key: string): Promise<boolean> {
    const client = this.adapter.getClient();
    const result = await client.del(key);
    return result > 0;
  }

  async exists(key: string): Promise<boolean> {
    const client = this.adapter.getClient();
    const result = await client.exists(key);
    return result === 1;
  }

  async expire(key: string, ttlSeconds: number): Promise<boolean> {
    const client = this.adapter.getClient();
    const result = await client.expire(key, ttlSeconds);
    return result === 1;
  }

  async ttl(key: string): Promise<number> {
    const client = this.adapter.getClient();
    return client.ttl(key);
  }

  async increment(key: string, by = 1): Promise<number> {
    const client = this.adapter.getClient();
    return client.incrby(key, by);
  }

  async flush(pattern?: string): Promise<number> {
    const client = this.adapter.getClient();
    let deletedCount = 0;

    if (!pattern) {
      throw new Error(
        "flush() without a pattern is too dangerous. Use flushall() explicitly or provide a pattern.",
      );
    }

    let cursor = "0";
    do {
      const result = await client.scan(cursor, "MATCH", pattern, "COUNT", 100);
      cursor = result[0];
      const keys = result[1];

      if (keys.length > 0) {
        deletedCount += keys.length;
        await client.del(...keys);
      }
    } while (cursor !== "0");

    return deletedCount;
  }
}
