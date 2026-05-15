import { logger } from "@repo/logger";
import Redis from "ioredis";
import type { RedisAdapter } from "./adapter";

type MessageHandler = (message: unknown) => void;
type PatternHandler = (channel: string, message: unknown) => void;

export class RedisPubSub {
  private subscriber: Redis | null = null;
  private subscribedChannels = new Map<string, Set<MessageHandler>>();
  private subscribedPatterns = new Map<string, Set<PatternHandler>>();
  private messageListenerAttached = false;
  private pmessageListenerAttached = false;

  constructor(private readonly adapter: RedisAdapter) {}

  async publish(channel: string, message: unknown): Promise<number> {
    const client = this.adapter.getClient();
    const serialized = JSON.stringify(message);
    const subscriberCount = await client.publish(channel, serialized);
    return subscriberCount;
  }

  async subscribe(
    channel: string,
    handler: MessageHandler,
  ): Promise<void> {
    await this.ensureSubscriber();

    if (!this.subscriber) {
      throw new Error("Subscriber not available");
    }

    // Track handler
    if (!this.subscribedChannels.has(channel)) {
      this.subscribedChannels.set(channel, new Set());
    }
    this.subscribedChannels.get(channel)!.add(handler);

    // Only subscribe to Redis if this is the first handler for this channel
    if (this.subscribedChannels.get(channel)!.size === 1) {
      await this.subscriber.subscribe(channel);
    }

    // Attach single shared message listener if not already attached
    if (!this.messageListenerAttached) {
      this.subscriber.on("message", (ch, message) => {
        const handlers = this.subscribedChannels.get(ch);
        if (!handlers) return;

        let parsed: unknown;
        try {
          parsed = JSON.parse(message);
        } catch {
          parsed = message;
        }

        for (const handler of handlers) {
          handler(parsed);
        }
      });
      this.messageListenerAttached = true;
    }
  }

  async unsubscribe(channel: string): Promise<void> {
    if (!this.subscriber) return;

    this.subscribedChannels.delete(channel);
    await this.subscriber.unsubscribe(channel);
  }

  async psubscribe(
    pattern: string,
    handler: PatternHandler,
  ): Promise<void> {
    await this.ensureSubscriber();

    if (!this.subscriber) {
      throw new Error("Subscriber not available");
    }

    // Track handler
    if (!this.subscribedPatterns.has(pattern)) {
      this.subscribedPatterns.set(pattern, new Set());
    }
    this.subscribedPatterns.get(pattern)!.add(handler);

    // Only subscribe to Redis if this is the first handler for this pattern
    if (this.subscribedPatterns.get(pattern)!.size === 1) {
      await this.subscriber.psubscribe(pattern);
    }

    // Attach single shared pmessage listener if not already attached
    if (!this.pmessageListenerAttached) {
      this.subscriber.on("pmessage", (p, ch, message) => {
        const handlers = this.subscribedPatterns.get(p);
        if (!handlers) return;

        let parsed: unknown;
        try {
          parsed = JSON.parse(message);
        } catch {
          parsed = message;
        }

        for (const handler of handlers) {
          handler(ch, parsed);
        }
      });
      this.pmessageListenerAttached = true;
    }
  }

  private async ensureSubscriber(): Promise<void> {
    if (this.subscriber) {
      return;
    }

    const client = this.adapter.getClient();
    this.subscriber = new Redis(client.options);

    await new Promise<void>((resolve, reject) => {
      if (!this.subscriber) {
        reject(new Error("Failed to create subscriber"));
        return;
      }

      this.subscriber.on("ready", () => {
        logger.info("[RedisPubSub] Subscriber connected");
        resolve();
      });

      this.subscriber.on("error", (err) => {
        logger.error({ err }, "[RedisPubSub] Subscriber error");
      });

      this.subscriber.connect().catch(reject);
    });
  }

  async disconnect(): Promise<void> {
    if (this.subscriber) {
      await this.subscriber.quit();
      this.subscriber = null;
      this.subscribedChannels.clear();
      this.subscribedPatterns.clear();
      this.messageListenerAttached = false;
      this.pmessageListenerAttached = false;
      logger.info("[RedisPubSub] Subscriber disconnected");
    }
  }
}
