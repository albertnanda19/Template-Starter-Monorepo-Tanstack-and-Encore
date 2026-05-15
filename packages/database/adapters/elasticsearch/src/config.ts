import type { ClientOptions } from "@elastic/elasticsearch/lib/client";

export interface ElasticsearchAdapterConfig {
  node: string | string[];
  auth?:
    | { username: string; password: string }
    | { apiKey: string };
  tls?: { rejectUnauthorized: boolean };
  requestTimeout?: number;
  maxRetries?: number;
  sniffOnStart?: boolean;
}

export function buildElasticsearchConfig(
  config: ElasticsearchAdapterConfig,
): ClientOptions {
  return {
    node: config.node,
    auth: config.auth,
    tls: config.tls,
    requestTimeout: config.requestTimeout ?? 30000,
    maxRetries: config.maxRetries ?? 3,
    sniffOnStart: config.sniffOnStart ?? false,
  };
}
