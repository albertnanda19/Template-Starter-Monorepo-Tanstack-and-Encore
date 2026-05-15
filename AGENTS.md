# AGENTS.md — AI Agent Rules for TanStack + Encore Monorepo

This file defines strict rules that ALL AI agents MUST follow when working in this monorepo.
These rules are non-negotiable and exist to ensure consistency, type-safety, and architectural integrity.

---

## 1. GENERAL RULES

- ALWAYS read this entire file before starting any task.
- NEVER skip a rule because it seems inconvenient or verbose.
- NEVER assume. If something is unclear, state your assumption explicitly before proceeding.
- ALWAYS run commands yourself. Never instruct the user to run commands manually.
- ALWAYS verify your work by running typecheck, lint, and build after every significant change.
- NEVER leave TODO comments in code. Either implement it or explicitly ask what to do.
- NEVER use `any` type in TypeScript. Use `unknown` and narrow it, or define a proper type.
- NEVER suppress TypeScript errors with `@ts-ignore` or `@ts-expect-error` unless absolutely
  necessary and always add a comment explaining why.
- ALWAYS prefer explicit types over inferred types for function parameters and return values.
- NEVER commit directly to `main` or `develop` branches.

---

## 2. MONOREPO STRUCTURE RULES

The monorepo structure is as follows and MUST NOT be changed without explicit instruction:
template-monorepo-tanstack-encore/
apps/
frontend/          → TanStack Start application (@repo/frontend)
backend/           → Encore.ts application (@repo/backend)
e2e/               → Playwright E2E tests (@repo/e2e)
packages/
api-types/         → Shared API contract types (@repo/api-types)
biome-config/      → Shared Biome configuration (@repo/biome-config)
database/
core/            → Database interfaces & ConnectionManager (@repo/database)
adapters/
postgres/      → PostgreSQL adapter (@repo/database-postgres)
redis/         → Redis adapter (@repo/database-redis)
mongodb/       → MongoDB adapter (@repo/database-mongodb)
mysql/         → MySQL adapter (@repo/database-mysql)
elasticsearch/ → Elasticsearch adapter (@repo/database-elasticsearch)
cassandra/     → Cassandra adapter (@repo/database-cassandra)
env/               → Type-safe environment variables (@repo/env)
logger/            → Shared Pino logger (@repo/logger)
typescript-config/ → Shared TypeScript configuration (@repo/typescript-config)
ui/                → Shared component library (@repo/ui)
utils/             → Shared utility functions (@repo/utils)
.devcontainer/
.github/
workflows/
.husky/
.vscode/
.changeset/

Rules:
- NEVER create new apps or packages without explicit instruction.
- NEVER move files between packages without explicit instruction.
- ALWAYS place new backend services inside `apps/backend/src/{service-name}/`.
- ALWAYS place new frontend routes inside `apps/frontend/src/routes/`.
- ALWAYS place new frontend components inside `apps/frontend/src/components/`.
- ALWAYS place new custom hooks inside `apps/frontend/src/hooks/`.
- ALWAYS place new frontend utilities inside `apps/frontend/src/lib/`.

---

## 3. PACKAGE MANAGER & RUNTIME RULES

- ALWAYS use `bun` as the package manager. NEVER use npm, yarn, or pnpm.
- ALWAYS use `bun add` to install dependencies, NEVER manually edit package.json dependencies
  and run install separately.
- ALWAYS install dependencies from the correct workspace. If a dependency is only used in
  one app, install it in that app, not at the root.
- Root-level devDependencies are ONLY for tools that apply to the entire monorepo
  (turbo, biome, husky, knip, changesets).
- ALWAYS use `bun run` to run scripts, not `npx` or `bunx` unless the tool requires it.
- When installing a new internal package as dependency, ALWAYS use `"*"` as the version:
  `"@repo/utils": "*"`

---

## 4. TYPESCRIPT RULES

- ALWAYS use TypeScript. No plain JavaScript files (.js) in src folders.
- ALWAYS use the correct tsconfig for each workspace:
  - Frontend apps: extends `@repo/typescript-config/frontend.json`
  - Backend apps: extends `@repo/typescript-config/backend.json`
  - Shared packages: extends `@repo/typescript-config/base.json`
- NEVER use `enum`. Use `const` objects with `as const` and derive the type:
```typescript
  // CORRECT
  const Direction = { Up: "up", Down: "down" } as const;
  type Direction = typeof Direction[keyof typeof Direction];

  // WRONG
  enum Direction { Up = "up", Down = "down" }
```
- ALWAYS use `type` over `interface` for object shapes unless the type needs to be extended
  by a class or augmented via declaration merging.
- ALWAYS use `unknown` instead of `any`. Narrow types explicitly.
- ALWAYS define explicit return types for all exported functions.
- NEVER use non-null assertion (`!`) unless you have verified the value cannot be null/undefined
  at that point, and add a comment explaining why.
- ALWAYS use `satisfies` operator for object literals when you want type checking without
  widening the type.

---

## 5. API CONTRACT RULES

Every API response from the backend MUST follow this exact contract. No exceptions.

```typescript
type ApiResponse<T = null> = {
  status: number;   // HTTP status code: 200, 201, 400, 401, 403, 404, 422, 500, etc.
  message: string;  // Human-readable message in English. Describe what happened.
  data: T;          // Response payload. Use null if there is no data.
};
```

Rules:
- ALWAYS use `ApiResponse<T>` from `@repo/api-types` as the return type for every endpoint.
- ALWAYS write `message` in English.
- ALWAYS use the correct HTTP status code in the `status` field, not always 200.
- NEVER return raw data without wrapping in `ApiResponse`.
- NEVER return `data: undefined`. Use `data: null` instead.
- ALWAYS use helper functions from `@repo/utils/api` to create responses:
  - `createSuccessResponse(data, message, status?)` for success
  - `createErrorResponse(message, status?)` for errors
- Status code conventions:
  - `200` → Successful GET or general success
  - `201` → Successful creation (POST)
  - `204` → Successful deletion (no content) — use `data: null`
  - `400` → Bad request / validation error
  - `401` → Unauthenticated
  - `403` → Unauthorized / forbidden
  - `404` → Resource not found
  - `422` → Unprocessable entity / business logic error
  - `500` → Internal server error

Example of a CORRECT endpoint response:
```typescript
// GET /v1/users/:id
return createSuccessResponse(user, "User retrieved successfully"); // status defaults to 200

// POST /v1/users
return createSuccessResponse(newUser, "User created successfully", 201);

// DELETE /v1/users/:id
return createSuccessResponse(null, "User deleted successfully", 204);

// User not found
return createErrorResponse("User not found", 404);
```

---

## 6. BACKEND RULES (Encore.ts)

- ALWAYS structure services inside `apps/backend/src/{service-name}/`.
- ALWAYS use API versioning. All endpoints MUST have the `/v1/` prefix (or `/v2/`, etc.).
- ALWAYS import env vars from `@repo/env/backend`. NEVER use `process.env` directly.
- ALWAYS use `@repo/logger` (server) for logging. NEVER use `console.log` in production code.
  Using `console.log` is only acceptable inside `logger` package itself.
- ALWAYS use `connectionManager` from `apps/backend/src/lib/database.ts` to access database clients.
- NEVER instantiate database clients (PostgresAdapter, RedisAdapter, etc.) directly inside
  a service. Always use the registered adapter from `connectionManager`.
- ALWAYS use Repository pattern for database access:
  - Create a repository class that extends `BaseRepository` from `@repo/database`
  - NEVER write database queries directly inside Encore service handlers
  - Service handlers ONLY call repository methods
- ALWAYS handle errors explicitly. Never let unhandled promise rejections propagate.
- ALWAYS validate request input. Use Zod schemas for validation.
- NEVER expose internal error details (stack traces, SQL errors) in API responses.
  Log the full error internally, return a generic message externally.
- ALWAYS use Encore's built-in secrets management for sensitive config in production.

Service structure template:
apps/backend/src/{service-name}/
{service-name}.ts          → Encore API handlers (thin layer, no business logic)
{service-name}.repository.ts → Database access via BaseRepository
{service-name}.schema.ts   → Zod schemas for input validation
{service-name}.types.ts    → TypeScript types specific to this service

---

## 7. FRONTEND RULES (TanStack)

- ALWAYS use TanStack Router for routing. NEVER use any other routing library.
- ALWAYS use TanStack Query for server state. NEVER fetch data directly in components.
- ALWAYS define query keys in `apps/frontend/src/lib/api/query-keys.ts`.
- ALWAYS create custom hooks in `apps/frontend/src/hooks/` for data fetching logic.
  NEVER write `useQuery` or `useMutation` directly inside components.
- ALWAYS use the generated Encore client from `apps/frontend/src/lib/api/client.ts`.
  NEVER use raw `fetch` or `axios` to call backend endpoints.
- ALWAYS import env vars from `@repo/env/frontend`. NEVER use `import.meta.env` directly.
- ALWAYS use `@repo/logger/browser` for logging. NEVER use `console.log` in components.
- ALWAYS use components from `@repo/ui` before creating new ones.
  If a needed component doesn't exist in `@repo/ui`, add it there first.
- ALWAYS use `cn()` from `@repo/ui` for conditional class names.
- NEVER use inline styles. Always use Tailwind CSS classes.
- ALWAYS use Tailwind CSS v4 utility classes. NEVER write custom CSS unless absolutely necessary.
- NEVER put business logic inside components. Components are for rendering only.

Route structure:
apps/frontend/src/routes/
__root.tsx                → Root layout
index.tsx                 → Home page (/)
{feature}/
index.tsx               → Feature list page (/{feature})
{id}.tsx                → Feature detail page (/{feature}/{id})

Component structure:
apps/frontend/src/components/
{feature}/
{component-name}.tsx    → Feature-specific component
shared/
{component-name}.tsx    → Reusable component used across features

---

## 8. DATABASE RULES

- ALWAYS use `connectionManager` from `@repo/database` to manage all database connections.
- NEVER create ad-hoc database connections. Always use registered adapters.
- ALWAYS implement `BaseRepository` from `@repo/database` for every database entity.
- ALWAYS use Repository Result pattern — never throw from repository methods:
```typescript
  // CORRECT
  const result = await userRepository.findById(id);
  if (!result.success) {
    return createErrorResponse(result.error.message, 404);
  }
  return createSuccessResponse(result.data, "User found");

  // WRONG
  const user = await userRepository.findById(id); // throws if not found
```
- PostgreSQL RULES:
  - ALWAYS use Drizzle ORM for queries. NEVER write raw SQL strings directly.
  - Exception: complex queries where Drizzle cannot express the SQL. Use `sql` template literal.
  - ALWAYS define schema in `packages/database/adapters/postgres/src/schema/`.
  - ALWAYS keep the Drizzle schema in sync with SQL migration files. Never use Drizzle Kit for migrations.
  - NEVER run `bun db:generate` or `bun db:migrate`. All migrations are managed by Encore.
- Redis RULES:
  - ALWAYS use `RedisCache` class from `@repo/database-redis/cache` for caching operations.
  - ALWAYS set TTL for cached values. NEVER cache without expiration.
  - ALWAYS use consistent key naming: `{resource}:{id}:{field?}`, example: `user:123:profile`
  - NEVER call `flush()` without a specific pattern. Always use `flush("pattern:*")`.
- For optional adapters (MongoDB, MySQL, Elasticsearch, Cassandra):
  - ONLY install and register adapters that are actually needed for the project.
  - ALWAYS add required env vars to `.env.example` when adding a new adapter.

---

## 9. SHARED PACKAGES RULES

- `@repo/api-types` → ONLY for types shared between frontend and backend. No logic.
- `@repo/ui` → ONLY React components. No business logic. No API calls.
- `@repo/utils` → ONLY pure utility functions. No side effects. No API calls.
- `@repo/logger` → ONLY logging. No business logic.
- `@repo/env` → ONLY environment variable definitions. No logic.
- `@repo/database` → ONLY interfaces, base classes, and ConnectionManager. No driver-specific code.
- NEVER import from `apps/*` inside `packages/*`. Packages must not depend on apps.
- NEVER create circular dependencies between packages.
- ALWAYS add new shared types to `@repo/api-types` if they are used by both frontend and backend.
- ALWAYS add new utility functions to `@repo/utils` if they are pure and reusable.

---

## 10. TESTING RULES

- ALWAYS write tests for every new feature or bug fix.
- ALWAYS place unit tests next to the file being tested OR in `src/test/` folder.
  Naming convention: `{filename}.test.ts` or `{filename}.spec.ts`.
- ALWAYS use Vitest for unit and integration tests.
- ALWAYS use MSW for mocking API calls in frontend tests.
- NEVER call real external services (databases, APIs) in unit tests. Always mock them.
- ALWAYS maintain minimum 80% code coverage. Never let coverage drop below threshold.
- ALWAYS use Playwright for E2E tests. Place them in `apps/e2e/tests/`.
- Test naming convention:
```typescript
  describe("{FeatureName}", () => {
    describe("{methodName}", () => {
      it("should {expected behavior} when {condition}", () => { ... });
    });
  });
```

---

## 11. CODE STYLE RULES (Biome)

- ALWAYS run `bun check` before committing. Never commit code that fails Biome checks.
- Formatting rules (enforced by Biome — do not override):
  - Indent: 2 spaces
  - Line width: 100 characters
  - Quotes: double quotes for strings
  - Semicolons: always
- NEVER disable Biome rules inline (`// biome-ignore`) without a clear comment explaining why.
- ALWAYS organize imports. Biome will handle the ordering automatically.
- NEVER mix default and named exports in the same file arbitrarily.
  Prefer named exports for everything. Use default export only for React page components
  (required by TanStack Router file-based routing).

---

## 12. GIT & COMMIT RULES

- ALWAYS follow Conventional Commits format: `type(scope): subject`
- Valid types: `feat`, `fix`, `docs`, `style`, `refactor`, `perf`, `test`, `build`, `ci`, `chore`, `revert`
- Subject MUST be in lowercase and under 100 characters.
- ALWAYS create a changeset (`bun changeset`) for changes that affect shared packages.
- NEVER force push to shared branches.
- Commit examples:
  - `feat(backend): add user authentication endpoint`
  - `fix(ui): correct button hover state`
  - `chore(deps): update drizzle-orm to 0.30.0`
  - `test(frontend): add useHealth hook tests`

---

## 13. ENVIRONMENT VARIABLE RULES

- ALWAYS define new env vars in `packages/env/src/backend.ts` or `packages/env/src/frontend.ts`.
- ALWAYS add new env vars to the relevant `.env.example` file.
- NEVER hardcode secrets, API keys, or credentials anywhere in the codebase.
- NEVER access `process.env` or `import.meta.env` directly. Always go through `@repo/env`.
- Frontend env vars MUST start with `VITE_`.
- ALWAYS provide sensible defaults for non-sensitive env vars.
- NEVER commit `.env` files. Only `.env.example` is committed.

---

## 14. ERROR HANDLING RULES

- ALWAYS use structured error handling. Never let errors bubble up unhandled.
- ALWAYS use error classes from `@repo/database/errors` for database errors.
- ALWAYS capture unexpected errors with Sentry: `captureException(error)` from `@repo/logger`.
- NEVER swallow errors silently. At minimum, log them.
- ALWAYS return appropriate HTTP status codes. Never return 200 for errors.
- Backend error handling pattern:
```typescript
  try {
    const result = await someRepository.action();
    if (!result.success) {
      logger.warn({ error: result.error }, "Operation failed");
      return createErrorResponse(result.error.message, 422);
    }
    return createSuccessResponse(result.data, "Success");
  } catch (error) {
    logger.error({ error }, "Unexpected error in handler");
    captureException(error);
    return createErrorResponse("An unexpected error occurred", 500);
  }
```

---

## 15. PERFORMANCE RULES

- ALWAYS lazy load routes in TanStack Router.
- ALWAYS set appropriate staleTime and gcTime in TanStack Query:
  - Default staleTime: `60 * 1000` (1 minute)
  - Default gcTime: `5 * 60 * 1000` (5 minutes)
- ALWAYS cache Redis responses with appropriate TTL.
- NEVER fetch data that is already in TanStack Query cache.
- ALWAYS use database indexes for frequently queried fields.
- ALWAYS use connection pooling. Never create new connections per request.
- NEVER do N+1 queries. Always batch or join.

---

## 16. MIGRATION RULES

- ALWAYS use Encore native SQL migration system. NEVER use Drizzle Kit for migrations.
- Migration files MUST be placed inside `apps/backend/src/{service-name}/migrations/`.
- Migration filename MUST follow the format: `{number}_{description}.up.sql`.
  - Number MUST be sequential starting from 1 with no gaps.
  - Description MUST use snake_case.
  - Example: `1_create_users.up.sql`, `2_add_users_index.up.sql`
- NEVER skip migration numbers. If migration 3 exists, migration 4 must come next.
- NEVER modify an existing migration file after it has been applied.
  Always create a new migration file for changes.
- NEVER delete migration files.
- ALWAYS update the Drizzle schema in `packages/database/adapters/postgres/src/schema/`
  to reflect changes made in migration SQL files.
### Generating Migration Files
- ALWAYS use the migration generator to create new migration files:
  `bun migration:generate --service <service> --name <name>`
- NEVER create migration files manually to avoid numbering mistakes.
- ALWAYS run `bun migration:validate` after generating to verify correctness.
- ALWAYS fill in the TODO sections in generated files before committing.
- NEVER commit a migration file that still has unfilled TODO comments.
- ALWAYS run `bun migration:list` to see existing migrations before creating new ones.
- ALWAYS run `bun migration:validate` after creating new migration files.
- Drizzle schema is for QUERYING ONLY. Never run `bun db:generate` or `bun db:migrate`.

---

## 17. SEEDER RULES

- ALWAYS place seeder files inside `apps/backend/scripts/seed/seeders/`.
- ALWAYS extend `BaseSeeder` for every new seeder class.
- ALWAYS place data factory functions inside `apps/backend/scripts/seed/data/`.
- ALWAYS set a unique `order` number per seeder. Order determines execution sequence.
  Lower order runs first. Seeders that have dependencies must have higher order numbers.
  Example: if UsersSeeder is order 1, PostsSeeder (depends on users) must be order 2.
- ALWAYS register new seeders in `apps/backend/scripts/seed/index.ts`.
- NEVER use random data in seeders. Data must be deterministic and predictable.
- NEVER run seeders in production. Seeders are for development and test only.
- ALWAYS provide both `development` and `test` data sets in data factory functions.
- Test data MUST be minimal (3-5 records) and predictable for use in integration tests.
- ALWAYS update Drizzle schema before writing seeder if new tables are involved.
- Available commands:
  - `bun seed:dev` → seed development data (verbose)
  - `bun seed:test` → seed test data (verbose)
  - `bun seed:fresh` → truncate all + seed development data

---

## 18. GRACEFUL SHUTDOWN RULES

- ALWAYS register cleanup logic via `shutdownManager` from
  `apps/backend/src/lib/shutdown.ts`. NEVER use `process.on("SIGTERM")` directly
  anywhere else in the codebase.
- ALWAYS call `shutdownManager.listen()` as the FIRST thing in the app bootstrap,
  before any other initialization.
- ALWAYS assign meaningful `priority` numbers to shutdown handlers:
  - Priority 1-4: Active request draining (HTTP, WebSocket)
  - Priority 5-9: Message queue / PubSub unsubscriptions
  - Priority 10-19: Database connections
  - Priority 20+: Logging flush, telemetry
- ALWAYS set a reasonable `timeout` per handler. Never set timeout to 0 or Infinity.
- NEVER call `process.exit()` directly anywhere outside of ShutdownManager.
- ALWAYS register a shutdown handler when creating a new long-lived resource
  (database connection, message queue consumer, cron job, etc).
- New resources that need shutdown handlers must be registered in their
  respective `lib/{resource}.ts` file, NOT in the entry point.

---

*Last updated: graceful shutdown system*
*This file MUST be updated whenever new architectural decisions are made.*