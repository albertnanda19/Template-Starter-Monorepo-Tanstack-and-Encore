import type { PoolOptions } from "mysql2";

export interface MySQLAdapterConfig {
  host: string;
  port: number;
  database: string;
  username: string;
  password: string;
  ssl?: boolean;
  connectionLimit?: number;
  connectTimeout?: number;
  timezone?: string;
}

export function buildMySQLConfig(config: MySQLAdapterConfig): PoolOptions {
  return {
    host: config.host,
    port: config.port,
    database: config.database,
    user: config.username,
    password: config.password,
    ssl: config.ssl ? {} : undefined,
    connectionLimit: config.connectionLimit ?? 10,
    connectTimeout: config.connectTimeout,
    timezone: config.timezone ?? "UTC",
  };
}
