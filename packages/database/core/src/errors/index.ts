// ──────────────────────────────────────────────────
// Base Error
// ──────────────────────────────────────────────────

export class DatabaseError extends Error {
  readonly code: string = "DATABASE_ERROR";
  readonly timestamp: Date = new Date();

  constructor(message: string, cause?: unknown) {
    super(message);
    this.name = "DatabaseError";
    if (cause !== undefined) {
      this.cause = cause;
    }
  }
}

// ──────────────────────────────────────────────────
// Connection Error
// ──────────────────────────────────────────────────

export class ConnectionError extends DatabaseError {
  readonly code = "CONNECTION_ERROR";

  constructor(adapterName: string, cause?: unknown) {
    super(`Failed to connect to database: ${adapterName}`, cause);
    this.name = "ConnectionError";
  }
}

// ──────────────────────────────────────────────────
// Query Error
// ──────────────────────────────────────────────────

export class QueryError extends DatabaseError {
  readonly code = "QUERY_ERROR";

  constructor(query: string, cause?: unknown) {
    super(`Query execution failed: ${query}`, cause);
    this.name = "QueryError";
  }
}

// ──────────────────────────────────────────────────
// Not Found Error
// ──────────────────────────────────────────────────

export class NotFoundError extends DatabaseError {
  readonly code = "NOT_FOUND";

  constructor(entity: string, id: string | number) {
    super(`Entity ${entity} with id ${id} not found`);
    this.name = "NotFoundError";
  }
}

// ──────────────────────────────────────────────────
// Duplicate Error
// ──────────────────────────────────────────────────

export class DuplicateError extends DatabaseError {
  readonly code = "DUPLICATE_ERROR";

  constructor(entity: string, field: string) {
    super(`Duplicate value for ${entity}.${field}`);
    this.name = "DuplicateError";
  }
}

// ──────────────────────────────────────────────────
// Transaction Error
// ──────────────────────────────────────────────────

export class TransactionError extends DatabaseError {
  readonly code = "TRANSACTION_ERROR";

  constructor() {
    super("Transaction failed and was rolled back");
    this.name = "TransactionError";
  }
}

// ──────────────────────────────────────────────────
// Union type
// ──────────────────────────────────────────────────

export type RepositoryError =
  | DatabaseError
  | ConnectionError
  | QueryError
  | NotFoundError
  | DuplicateError
  | TransactionError;
