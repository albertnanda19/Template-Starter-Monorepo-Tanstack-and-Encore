import type { DatabaseConfig } from "@repo/database";

export interface PostgresAdapterConfig extends DatabaseConfig {
  schema?: string;
  maxConnections?: number;
  applicationName?: string;
}

export function buildConnectionString(config: PostgresAdapterConfig): string {
  const base = `postgresql://${config.username}:${config.password}@${config.host}:${config.port}/${config.database}`;
  if (config.ssl) {
    return `${base}?sslmode=require`;
  }
  return base;
}

export function buildDrizzleConfig(config: PostgresAdapterConfig) {
  return {
    connectionString: buildConnectionString(config),
    maxConnections: config.maxConnections ?? 10,
    schema: config.schema ?? "public",
    applicationName: config.applicationName,
    poolMin: config.poolMin,
    poolMax: config.poolMax,
    connectionTimeout: config.connectionTimeout,
    idleTimeout: config.idleTimeout,
  };
}
