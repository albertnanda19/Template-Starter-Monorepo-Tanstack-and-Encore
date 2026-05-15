import {
  mysqlTable,
  serial,
  varchar,
  datetime,
} from "drizzle-orm/mysql-core";
import { sql } from "drizzle-orm";

export function timestamps() {
  return {
    createdAt: datetime("created_at").default(sql`CURRENT_TIMESTAMP`).notNull(),
    updatedAt: datetime("updated_at").default(sql`CURRENT_TIMESTAMP`).notNull(),
  } as const;
}

export function softDelete() {
  return {
    deletedAt: datetime("deleted_at"),
  } as const;
}

// ── Example Table ─────────────────────────────────

export const users = mysqlTable("users", {
  id: serial("id").primaryKey(),
  email: varchar("email", { length: 255 }).notNull().unique(),
  name: varchar("name", { length: 255 }).notNull(),
  ...timestamps(),
  ...softDelete(),
});

export type User = typeof users.$inferSelect;
export type NewUser = typeof users.$inferInsert;
