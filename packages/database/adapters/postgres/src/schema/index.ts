import {
  pgTable,
  serial,
  varchar,
  timestamp,
} from "drizzle-orm/pg-core";

export function timestamps() {
  return {
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at")
      .defaultNow()
      .notNull()
  } as const;
}

export function softDelete() {
  return {
    deletedAt: timestamp("deleted_at"),
  } as const;
}

// ── Example Table ─────────────────────────────────

export const users = pgTable("users", {
  id: serial("id").primaryKey(),
  email: varchar("email", { length: 255 }).notNull().unique(),
  name: varchar("name", { length: 255 }).notNull(),
  ...timestamps(),
  ...softDelete(),
});

export type User = typeof users.$inferSelect;
export type NewUser = typeof users.$inferInsert;
