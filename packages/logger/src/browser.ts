type LogFn = (msg: string, ...args: unknown[]) => void;

export interface BrowserLogger {
  info: LogFn;
  warn: LogFn;
  error: LogFn;
  debug: LogFn;
}

const isProduction = typeof process !== "undefined" && process.env?.NODE_ENV === "production";

const style = {
  info: "color: #3b82f6; font-weight: bold;",
  warn: "color: #f59e0b; font-weight: bold;",
  error: "color: #ef4444; font-weight: bold;",
  debug: "color: #6b7280; font-weight: bold;",
};

function createLogFn(level: keyof typeof style): LogFn {
  return (msg: string, ...args: unknown[]) => {
    if (isProduction && level === "debug") return;

    const timestamp = new Date().toISOString().slice(11, 19);
    const prefix = `%c[${timestamp}] [${level.toUpperCase()}]%c`;
    const reset = "color: inherit; font-weight: normal;";

    if (args.length > 0) {
      // biome-ignore lint/suspicious/noConsole: browser logger uses console
      console[level](prefix, style[level], reset, msg, ...args);
    } else {
      // biome-ignore lint/suspicious/noConsole: browser logger uses console
      console[level](prefix, style[level], reset, msg);
    }
  };
}

export const logger: BrowserLogger = {
  info: createLogFn("info"),
  warn: createLogFn("warn"),
  error: createLogFn("error"),
  debug: createLogFn("debug"),
};
