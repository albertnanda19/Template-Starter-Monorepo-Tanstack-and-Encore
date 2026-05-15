import type { MongoClientOptions } from "mongodb";

export interface MongoAdapterConfig {
  uri: string;
  database: string;
  authSource?: string;
  replicaSet?: string;
  tls?: boolean;
  serverSelectionTimeoutMS?: number;
  connectTimeoutMS?: number;
  maxPoolSize?: number;
}

export function buildMongoConfig(
  config: MongoAdapterConfig,
): MongoClientOptions {
  return {
    authSource: config.authSource ?? "admin",
    replicaSet: config.replicaSet,
    tls: config.tls ?? false,
    serverSelectionTimeoutMS: config.serverSelectionTimeoutMS ?? 5000,
    connectTimeoutMS: config.connectTimeoutMS ?? 10000,
    maxPoolSize: config.maxPoolSize ?? 10,
  };
}
