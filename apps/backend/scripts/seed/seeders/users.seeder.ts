import { users } from "@repo/database-postgres/schema";
import { eq } from "drizzle-orm";
import { BaseSeeder } from "../base-seeder";
import { generateUserData } from "../data/users.data";
import type { SeederOptions } from "../types";

export class UsersSeeder extends BaseSeeder {
  name = "UsersSeeder";
  order = 1;

  async seed(options: SeederOptions): Promise<{ inserted: number; skipped: number }> {
    this.checkConnection();

    if (options.truncate) {
      this.log("Truncating users table...", options);
      await this.truncateTable("users");
    }

    const userCount = options.environment === "development" ? 20 : 3;
    const data = generateUserData(userCount, options.environment);

    let inserted = 0;
    let skipped = 0;

    for (let i = 0; i < data.length; i++) {
      const user = data[i];

      // Check if email already exists
      const existing = await this.db
        .select({ id: users.id })
        .from(users)
        .where(eq(users.email, user.email))
        .limit(1);

      if (existing.length > 0) {
        skipped++;
        this.log(`Skipped duplicate: ${user.email}`, options);
        continue;
      }

      // Insert new user
      await this.db.insert(users).values({
        email: user.email,
        name: user.name,
      });

      inserted++;

      if (options.verbose && inserted % 5 === 0) {
        this.log(`Progress: ${inserted} users inserted...`, options);
      }
    }

    this.log(`Done: ${inserted} inserted, ${skipped} skipped`, options);
    return { inserted, skipped };
  }
}
