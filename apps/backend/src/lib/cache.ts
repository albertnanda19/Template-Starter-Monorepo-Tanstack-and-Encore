import type { RedisAdapter } from "@repo/database-redis/adapter";
import { RedisCache } from "@repo/database-redis/cache";
import { RedisPubSub } from "@repo/database-redis/pubsub";
import { logger } from "@repo/logger";
import { connectionManager } from "./database";
import { shutdownManager } from "./shutdown";

export function getCache(): RedisCache {
  const adapter = connectionManager.get("cache") as RedisAdapter;
  return new RedisCache(adapter);
}

export function getPubSub(): RedisPubSub {
  const adapter = connectionManager.get("cache") as RedisAdapter;
  return new RedisPubSub(adapter);
}

// Register Redis PubSub shutdown handler
shutdownManager.register({
  name: "RedisPubSubSubscriptions",
  priority: 5,
  timeout: 5000,
  handler: async () => {
    logger.info("[RedisPubSub] Disconnecting subscriber connections...");
  },
});
