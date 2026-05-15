# Template Monorepo TanStack + Encore

Monorepo template untuk pengembangan full-stack modern menggunakan **TanStack** (React, Router, Query, Start) di frontend dan **Encore** (TypeScript) di backend, dengan manajemen monorepo via **Turborepo** dan **Bun**.

## Stack

| Layer | Teknologi |
|-------|-----------|
| **Frontend** | React 19, TanStack Start, TanStack Router, TanStack Query, Vite, Tailwind CSS v4, shadcn/ui, Motion (Framer Motion) |
| **Backend** | Encore (TypeScript), Hono |
| **Shared** | API Types (workspace package) |
| **Testing** | Vitest (unit), Playwright (E2E) |
| **Linter/Formatter** | Biome |
| **Package Manager** | Bun |
| **Monorepo Tool** | Turborepo |
| **CI/CD** | GitHub Actions |

## Getting Started

```bash
# Clone repository
git clone <repo-url>
cd template-monorepo-tanstack-encore

# Install dependencies
bun install

# Setup frontend (dev mode)
bun dev
```

### Prerequisites

- **Bun** v1.x atau lebih baru — [Install Bun](https://bun.sh/docs/installation)
- **Node.js** 18.x atau lebih baru (opsional, untuk tooling tertentu)

## Scripts

Semua script dijalankan dari root workspace:

| Script | Deskripsi |
|--------|-----------|
| `bun dev` | Menjalankan semua workspace di dev mode |
| `bun build` | Build production untuk semua workspace |
| `bun lint` | Lint semua workspace dengan Biome |
| `bun typecheck` | TypeScript type checking semua workspace |
| `bun test` | Menjalankan semua unit test |
| `bun format` | Format kode dengan Biome |
| `bun check` | Lint + format check dengan Biome |

### Per-Workspace Scripts

```bash
# Frontend
cd apps/frontend && bun dev          # Dev server (port 3000)
cd apps/frontend && bun test         # Unit test (Vitest)
cd apps/frontend && bun test:watch   # Vitest watch mode

# Backend
cd apps/backend && bun dev           # Encore dev server
cd apps/backend && bun test          # Unit test (Vitest)

# E2E
cd apps/e2e && bun test              # Playwright test
cd apps/e2e && bun test:ui           # Playwright UI mode
cd apps/e2e && bun test:report       # Buka HTML report
```

## Structure

```
template-monorepo-tanstack-encore/
├── apps/
│   ├── frontend/          # React + TanStack Start frontend
│   │   ├── src/
│   │   │   ├── components/   # UI components (shadcn/ui + custom)
│   │   │   │   ├── icons/    # Animated icons (HoverIcons)
│   │   │   │   └── ui/       # shadcn/ui components
│   │   │   ├── lib/          # Utility functions (cn, etc.)
│   │   │   ├── routes/       # TanStack Router routes
│   │   │   ├── test/         # Vitest setup & tests
│   │   │   └── styles.css    # Global styles + Tailwind config
│   │   ├── vitest.config.ts
│   │   └── components.json   # shadcn/ui config
│   ├── backend/            # Encore backend (TypeScript + Hono)
│   │   ├── src/
│   │   │   ├── health/       # Health check endpoint
│   │   │   └── test/         # Vitest setup & tests
│   │   └── vitest.config.ts
│   └── e2e/                # Playwright E2E tests
│       ├── tests/            # Test specs
│       └── playwright.config.ts
├── packages/
│   ├── api-types/          # Shared TypeScript types for API
│   ├── biome-config/       # Shared Biome configuration
│   └── typescript-config/  # Shared TypeScript configurations
├── .github/workflows/
│   ├── ci.yml              # CI pipeline (lint → test → build)
│   └── e2e.yml             # E2E tests on main push
├── turbo.json              # Turborepo pipeline configuration
├── biome.json              # Root Biome configuration
└── package.json            # Root workspace configuration
```

## Packages

Monorepo ini memiliki beberapa shared packages yang digunakan bersama oleh frontend dan backend:

| Package | Deskripsi |
|---------|-----------|
| `@repo/api-types` | API contract types — tipe data bersama untuk request/response API |
| `@repo/ui` | Shared component library — komponen UI reusable (React) |
| `@repo/utils` | Shared utility functions — fungsi helper bersama (format tanggal, string, dsb.) |
| `@repo/logger` | Shared logger — logging terstruktur berbasis Pino untuk backend & browser |
| `@repo/env` | Type-safe environment variables — validasi env vars dengan T3 Env |
| `@repo/typescript-config` | Shared TypeScript config — base, backend, dan frontend tsconfig |
| `@repo/biome-config` | Shared Biome config — konfigurasi linter & formatter terpusat |

## Development Tools

| Tool | Perintah | Deskripsi |
|------|----------|-----------|
| Docker | `bun docker:dev` | Menjalankan semua service dengan Docker Compose |
| Changesets | `bun changeset` | Membuat changeset untuk versioning & changelog |
| Dead Code Analysis | `bun knip` | Mendeteksi unused files, dependencies, dan exports |
| Coverage | `bun turbo test:coverage` | Menjalankan unit test dengan laporan coverage (threshold 80%) |

## Commit Convention

Semua commit **wajib** mengikuti **Conventional Commits**. Format:

```
type(scope): subject
```

Lihat [CONTRIBUTING.md](./CONTRIBUTING.md) untuk daftar lengkap tipe, scope, dan contoh commit valid.

## Environment Variables

Setiap aplikasi memiliki file `.env.example` sebagai template konfigurasi environment:

```bash
# Frontend (apps/frontend/.env.example)
cp apps/frontend/.env.example apps/frontend/.env

# Backend (apps/backend/.env.example)
cp apps/backend/.env.example apps/backend/.env
```

Kemudian isi nilai variabel sesuai environment yang digunakan. File `.env` sudah di-*gitignore* dan tidak akan masuk ke repository.

### Daftar Environment Variables

**Frontend:**
- `VITE_API_URL` — Base URL backend API (default: `http://localhost:4000`)
- `VITE_APP_NAME` — Nama aplikasi (default: `My App`)
- `VITE_SENTRY_DSN` — DSN Sentry untuk error tracking (opsional, kosongkan jika tidak pakai Sentry)
- `VITE_APP_ENV` — Environment (`development` / `production`)
- `VITE_ANALYTICS_URL` — Endpoint analytics (opsional)

**Backend:**
- `NODE_ENV` — Environment (`development` / `production`)
- `PORT` — Port server (default: `4000`)
- `CORS_ORIGIN` — Origin yang diizinkan CORS (default: `http://localhost:3000`)
- `SENTRY_DSN` — DSN Sentry untuk error tracking (opsional)

## API Contract

Semua endpoint API mengikuti format response standar berikut:

```typescript
interface ApiResponse<T = unknown> {
  status: number;    // HTTP status code (200, 400, 404, 500, etc.)
  message: string;   // Human-readable status message
  data: T | null;    // Response payload (null jika error)
}
```

### Contoh Response

**Success (200):**
```json
{
  "status": 200,
  "message": "ok",
  "data": { ... }
}
```

**Error (404):**
```json
{
  "status": 404,
  "message": "not found",
  "data": null
}
```

## Database Architecture

Monorepo ini memiliki layer database modular yang terdiri dari **core interfaces**, **ConnectionManager**, dan **adapter packages** untuk berbagai database.

### Repository Pattern

Semua akses database menggunakan **Repository Pattern** untuk memisahkan logika bisnis dari detail implementasi database:

```typescript
import { BaseRepository } from "@repo/database";

class UserRepository extends BaseRepository<User, CreateUserDTO, UpdateUserDTO> {
  async findById(id: string) {
    const result = await this.adapter.client.query("SELECT * FROM users WHERE id = $1", [id]);
    // ...
  }
}
```

Keuntungan Repository Pattern:
- **Abstraksi database** — Service handlers tidak perlu tahu database apa yang digunakan
- **Testability** — Repository bisa di-mock dengan mudah di unit test
- **Konsistensi** — Semua operasi database melalui method yang sama (`findById`, `create`, `update`, `delete`)

Semua repository method mengembalikan `RepositoryResult<T>` — tidak pernah throw:
```typescript
const result = await userRepository.findById(id);
if (!result.success) {
  return createErrorResponse(result.error.message, 404);
}
return createSuccessResponse(result.data, "User found");
```

### ConnectionManager

`ConnectionManager` (dari `@repo/database`) adalah **singleton** yang mengelola semua koneksi database secara terpusat:

- **Register** — Daftarkan adapter ke `ConnectionManager` saat startup
- **Connect All** — `connectionManager.connectAll()` untuk connect semua adapter sekaligus
- **Health Check** — `connectionManager.healthCheckAll()` untuk cek status semua koneksi
- **Get Adapter** — `connectionManager.get<T>("name")` untuk mengakses adapter tertentu

Cara kerja:
1. Backend startup memanggil `initDatabase()` di `apps/backend/src/lib/database.ts`
2. Fungsi ini membuat instance adapter (PostgresAdapter, RedisAdapter) dan mendaftarkannya ke `ConnectionManager`
3. Setelah semua adapter terdaftar, `connectionManager.connectAll()` dijalankan
4. Service handlers mengakses database melalui `connectionManager.get("primary")`

### Available Adapters

| Package | Database | Default |
|---------|----------|---------|
| `@repo/database-postgres` | PostgreSQL | ✅ Yes |
| `@repo/database-redis` | Redis | ✅ Yes |
| `@repo/database-mongodb` | MongoDB | Optional |
| `@repo/database-mysql` | MySQL | Optional |
| `@repo/database-elasticsearch` | Elasticsearch | Optional |
| `@repo/database-cassandra` | Cassandra | Optional |

### Adding an Optional Adapter

Untuk menambahkan optional adapter (misalnya MongoDB) ke project:

```bash
# 1. Install package
cd apps/backend && bun add @repo/database-mongodb

# 2. Register adapter di apps/backend/src/lib/database.ts
import { MongoAdapter } from "@repo/database-mongodb/adapter";

const mongoAdapter = new MongoAdapter({
  name: "analytics",
  config: {
    uri: backendEnv.MONGO_URI,
    database: backendEnv.MONGO_DB,
  },
});
connectionManager.register("analytics", mongoAdapter);

# 3. Update .env.example dengan env vars yang diperlukan
# MONGO_URI=mongodb://localhost:27017
# MONGO_DB=analytics

# 4. Jalankan typecheck untuk verifikasi
bun turbo typecheck
```

## AI Agent Rules

File **[AGENTS.md](./AGENTS.md)** di root monorepo berisi **rules ketat** yang **WAJIB** dibaca dan dipatuhi oleh semua AI Agent (termasuk Codebuff, Cursor, GitHub Copilot, dll.) sebelum melakukan perubahan kode.

Aturan ini mencakup:
- **General Rules** — Larangan `any` type, wajib typecheck setelah perubahan, dll.
- **Monorepo Structure** — Dimana menempatkan file baru, larangan memindahkan package
- **Package Manager** — Wajib `bun`, larangan npm/yarn/pnpm
- **TypeScript** — `enum` dilarang, wajib `unknown` bukan `any`, return types eksplisit
- **API Contract** — Semua response wajib `ApiResponse<T>`
- **Backend (Encore.ts)** — Repository Pattern, env vars via `@repo/env`, API versioning
- **Frontend (TanStack)** — TanStack Router + Query, custom hooks, `@repo/ui`
- **Database** — `ConnectionManager`, `BaseRepository`, Repository Result pattern
- **Shared Packages** — Batasan tanggung jawab masing-masing package
- **Testing** — Vitest, MSW, Playwright, minimum 80% coverage
- **Code Style (Biome)** — Format dan lint otomatis
- **Git & Commit** — Conventional Commits, changesets
- **Environment Variables** — Definisi via `@repo/env`, `.env.example`
- **Error Handling** — Structured, Sentry, status codes
- **Performance** — Lazy loading, caching, connection pooling

> **Penting:** Sebelum memulai task apapun, AI Agent **WAJIB** membaca `AGENTS.md` terlebih dahulu.
