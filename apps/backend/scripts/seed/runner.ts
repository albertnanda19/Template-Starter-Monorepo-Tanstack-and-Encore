import { connectionManager } from "@repo/database";
import type { Seeder, SeederOptions, SeederResult } from "./types";

export class SeederRunner {
  private seeders: Seeder[] = [];

  register(seeder: Seeder): SeederRunner {
    this.seeders.push(seeder);
    return this;
  }

  async run(options: SeederOptions): Promise<void> {
    const sorted = [...this.seeders].sort((a, b) => a.order - b.order);

    console.log("\n🌱 Seeder Runner");
    console.log("================");
    console.log(`   Environment: ${options.environment}`);
    console.log(`   Truncate:    ${options.truncate ? "yes" : "no"}`);
    console.log(`   Seeders:     ${sorted.length} registered\n`);

    const results: SeederResult[] = [];
    let hasError = false;

    for (const seeder of sorted) {
      console.log(`▶ Running ${seeder.name}...`);
      const result = await seeder.run(options);

      if (result.error) {
        console.error(`  ✗ ${seeder.name} failed: ${result.error}`);
        hasError = true;
      } else {
        console.log(`  ✓ ${seeder.name} completed (${result.duration}ms)`);
      }

      results.push(result);
    }

    // Summary table
    const seederNameMax = Math.max(
      ...results.map((r) => r.seederName.length),
      6, // minimum: "Seeder"
    );

    const divider = `┌${"─".repeat(seederNameMax + 2)}┬${"─".repeat(10)}┬${"─".repeat(9)}┬${"─".repeat(10)}┬${"─".repeat(8)}┐`;
    const header = `│ ${"Seeder".padEnd(seederNameMax)} │ Inserted │ Skipped  │ Duration  │ Status  │`;
    const separator = `├${"─".repeat(seederNameMax + 2)}┼${"─".repeat(10)}┼${"─".repeat(9)}┼${"─".repeat(10)}┼${"─".repeat(8)}┤`;

    console.log(`\n${divider}`);
    console.log(header);
    console.log(separator);

    let totalInserted = 0;
    let totalSkipped = 0;
    let totalFailed = 0;

    for (const result of results) {
      const status = result.error ? "❌" : "✅";
      if (result.error) totalFailed++;

      console.log(
        `│ ${result.seederName.padEnd(seederNameMax)} │ ${String(result.inserted).padStart(8)} │ ${String(result.skipped).padStart(7)} │ ${String(result.duration).padStart(8)}ms │ ${status.padEnd(6)} │`,
      );

      totalInserted += result.inserted;
      totalSkipped += result.skipped;
    }

    const footer = `└${"─".repeat(seederNameMax + 2)}┴${"─".repeat(10)}┴${"─".repeat(9)}┴${"─".repeat(10)}┴${"─".repeat(8)}┘`;
    console.log(footer);
    console.log(
      `\n📊 Total: ${totalInserted} inserted, ${totalSkipped} skipped, ${totalFailed} failed`,
    );

    // Disconnect all
    await connectionManager.disconnectAll();

    if (hasError) {
      console.log("\n❌ Seeding completed with errors");
      process.exit(1);
    }

    console.log("\n✅ Seeding completed successfully");
  }
}
