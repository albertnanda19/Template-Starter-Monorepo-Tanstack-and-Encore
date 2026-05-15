import type { PostgresAdapter } from "@repo/database-postgres/adapter";
import { sql } from "drizzle-orm";
import type { PostgresJsDatabase } from "drizzle-orm/postgres-js";
import { connectionManager } from "../../src/lib/database";
import type { Seeder, SeederOptions, SeederResult } from "./types";

export abstract class BaseSeeder implements Seeder {
  abstract name: string;
  abstract order: number;

  protected db!: PostgresJsDatabase;

  protected checkConnection(): void {
    if (!this.db) {
      const adapter = connectionManager.get("primary") as PostgresAdapter;
      this.db = adapter.getDrizzle();
    }
  }

  abstract seed(options: SeederOptions): Promise<{ inserted: number; skipped: number }>;

  async run(options: SeederOptions): Promise<SeederResult> {
    const start = Date.now();

    try {
      this.checkConnection();
      const { inserted, skipped } = await this.seed(options);
      const duration = Date.now() - start;
      return { seederName: this.name, inserted, skipped, duration };
    } catch (error) {
      const duration = Date.now() - start;
      const message = error instanceof Error ? error.message : String(error);
      return { seederName: this.name, inserted: 0, skipped: 0, duration, error: message };
    }
  }

  protected log(message: string, options: SeederOptions): void {
    if (options.verbose) {
      console.log(`[${this.name}] ${message}`);
    }
  }

  protected async truncateTable(tableName: string): Promise<void> {
    this.checkConnection();
    await this.db.execute(
      sql`TRUNCATE TABLE ${sql.identifier(tableName)} RESTART IDENTITY CASCADE`,
    );
  }
}
