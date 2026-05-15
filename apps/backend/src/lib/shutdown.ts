import { logger } from "@repo/logger";
import { captureException } from "./sentry";

type ShutdownHandler = {
  name: string;
  priority: number;
  timeout: number;
  handler: () => Promise<void>;
};

export class ShutdownManager {
  private handlers: ShutdownHandler[] = [];
  private isShuttingDown = false;
  private shutdownTimeout = 30000;
  private static instance: ShutdownManager;

  private constructor() {}

  static getInstance(): ShutdownManager {
    if (!ShutdownManager.instance) {
      ShutdownManager.instance = new ShutdownManager();
    }
    return ShutdownManager.instance;
  }

  get shuttingDown(): boolean {
    return this.isShuttingDown;
  }

  register(handler: ShutdownHandler): void {
    this.handlers.push(handler);
    this.handlers.sort((a, b) => a.priority - b.priority);
    logger.info(
      `[ShutdownManager] Handler "${handler.name}" registered (priority: ${handler.priority})`,
    );
  }

  async shutdown(signal: string): Promise<void> {
    if (this.isShuttingDown) {
      logger.warn("[ShutdownManager] Already shutting down, ignoring duplicate signal");
      return;
    }

    this.isShuttingDown = true;
    logger.info(`[ShutdownManager] Shutdown initiated (signal: ${signal})`);

    for (const handler of this.handlers) {
      try {
        logger.info(`[ShutdownManager] Running handler: ${handler.name}`);
        await Promise.race([
          handler.handler(),
          new Promise((_, reject) =>
            setTimeout(
              () =>
                reject(new Error(`Handler "${handler.name}" timed out after ${handler.timeout}ms`)),
              handler.timeout,
            ),
          ),
        ]);
        logger.info(`[ShutdownManager] Handler "${handler.name}" completed`);
      } catch (err) {
        const message = err instanceof Error ? err.message : String(err);
        logger.warn({ err }, `[ShutdownManager] Handler "${handler.name}" failed: ${message}`);
      }
    }

    logger.info("[ShutdownManager] All handlers completed. Exiting.");
    process.exit(0);
  }

  async forceShutdown(): Promise<void> {
    logger.fatal(
      "[ShutdownManager] Force shutdown triggered — some handlers may not have completed cleanly",
    );
    process.exit(1);
  }

  listen(): void {
    process.on("SIGTERM", () => this.shutdown("SIGTERM"));
    process.on("SIGINT", () => this.shutdown("SIGINT"));
    process.on("SIGHUP", () => this.shutdown("SIGHUP"));

    process.on("uncaughtException", (error) => {
      logger.error({ err: error }, "[ShutdownManager] Uncaught exception");
      captureException(error);
      setTimeout(() => process.exit(1), 1000).unref();
    });

    process.on("unhandledRejection", (reason) => {
      logger.warn({ err: reason }, "[ShutdownManager] Unhandled promise rejection");
      if (reason instanceof Error) {
        captureException(reason);
      }
    });

    // Safety net: force shutdown if normal shutdown takes too long
    setTimeout(() => this.forceShutdown(), this.shutdownTimeout + 5000).unref();
  }
}

export const shutdownManager = ShutdownManager.getInstance();
