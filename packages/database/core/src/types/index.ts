import type { RepositoryError } from "../errors/index";

// ──────────────────────────────────────────────────
// Database Config
// ──────────────────────────────────────────────────

export interface DatabaseConfig {
  host: string;
  port: number;
  database: string;
  username: string;
  password: string;
  ssl?: boolean;
  poolMin?: number;
  poolMax?: number;
  connectionTimeout?: number;
  idleTimeout?: number;
}

// ──────────────────────────────────────────────────
// Database Health
// ──────────────────────────────────────────────────

export interface DatabaseHealth {
  name: string;
  type: string;
  status: "connected" | "disconnected" | "error";
  latency?: number;
  error?: string;
  checkedAt: Date;
}

// ──────────────────────────────────────────────────
// Database Adapter
// ──────────────────────────────────────────────────

export interface DatabaseAdapter {
  readonly name: string;
  readonly type: string;
  connect(): Promise<void>;
  disconnect(): Promise<void>;
  healthCheck(): Promise<DatabaseHealth>;
  getClient<T = unknown>(): T;
  isConnected(): boolean;
}

// ──────────────────────────────────────────────────
// Query Filter
// ──────────────────────────────────────────────────

export type QueryFilter<T> = Partial<T> & {
  _limit?: number;
  _offset?: number;
  _orderBy?: keyof T;
  _orderDir?: "asc" | "desc";
};

// ──────────────────────────────────────────────────
// Paginated Result
// ──────────────────────────────────────────────────

export interface PaginatedResult<T> {
  data: T[];
  total: number;
  limit: number;
  offset: number;
  hasMore: boolean;
}

// ──────────────────────────────────────────────────
// Repository Result
// ──────────────────────────────────────────────────

export type RepositoryResult<T> =
  | { success: true; data: T }
  | { success: false; error: RepositoryError };

// ──────────────────────────────────────────────────
// Transaction Function
// ──────────────────────────────────────────────────

export type TransactionFn<T> = (client: unknown) => Promise<T>;
