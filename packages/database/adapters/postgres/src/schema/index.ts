// IMPORTANT: This schema is for QUERYING ONLY via Drizzle ORM.
// Do NOT use drizzle-kit to generate or run migrations.
// Migrations are managed by Encore — see apps/backend/src/{service}/migrations/

import { pgTable, serial, timestamp, varchar } from "drizzle-orm/pg-core";

export function timestamps() {
  return {
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
  } as const;
}

export function softDelete() {
  return {
    deletedAt: timestamp("deleted_at", { withTimezone: true }),
  } as const;
}

// ── Users Table ───────────────────────────────────
// Mirrors the SQL migration: apps/backend/src/users/migrations/1_create_users.up.sql

export const users = pgTable("users", {
  id: serial("id").primaryKey(),
  email: varchar("email", { length: 255 }).notNull().unique(),
  name: varchar("name", { length: 255 }).notNull(),
  ...timestamps(),
  ...softDelete(),
});

export type User = typeof users.$inferSelect;
export type NewUser = typeof users.$inferInsert;
