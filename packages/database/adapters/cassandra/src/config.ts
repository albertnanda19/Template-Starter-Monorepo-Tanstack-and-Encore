import type { DseClientOptions } from "cassandra-driver";

export interface CassandraAdapterConfig {
  contactPoints: string[];
  localDataCenter: string;
  keyspace: string;
  credentials?: {
    username: string;
    password: string;
  };
  socketOptions?: {
    connectTimeout: number;
  };
  pooling?: {
    coreConnectionsPerHost: Record<number, number>;
  };
}

export function buildCassandraConfig(
  config: CassandraAdapterConfig,
): DseClientOptions {
  return {
    contactPoints: config.contactPoints,
    localDataCenter: config.localDataCenter,
    keyspace: config.keyspace,
    credentials: config.credentials,
    socketOptions: config.socketOptions,
    pooling: config.pooling ?? {
      coreConnectionsPerHost: {
        [0]: 1,  // local
        [1]: 1,  // remote
        [2]: 1,  // local secondary
        [3]: 1,  // remote secondary
      },
    },
  };
}
