import pino from "pino";

export function createLogger(options?: pino.LoggerOptions) {
  const env = process.env.NODE_ENV ?? "development";

  const level = env === "test" ? "silent" : env === "production" ? "info" : "debug";

  const transport =
    env === "development"
      ? {
          target: "pino-pretty",
          options: {
            colorize: true,
            translateTime: "SYS:standard",
            ignore: "pid,hostname",
          },
        }
      : undefined;

  return pino({
    level,
    transport,
    ...options,
    base: {
      service: "backend",
      env,
      ...options?.base,
    },
  });
}

export const logger = createLogger();
