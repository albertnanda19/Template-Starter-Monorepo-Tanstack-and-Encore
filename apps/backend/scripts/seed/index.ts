import { createInterface } from "node:readline";
import { initDatabase } from "../../src/lib/database";
import { SeederRunner } from "./runner";
import { UsersSeeder } from "./seeders/users.seeder";
import type { SeedEnvironment, SeederOptions } from "./types";

function parseArgs(): SeederOptions & { help: boolean } {
  const args = process.argv.slice(2);
  let environment: SeedEnvironment = "development";
  let truncate = false;
  let verbose = false;
  let help = false;

  for (let i = 0; i < args.length; i++) {
    switch (args[i]) {
      case "--env":
        if (args[i + 1] && (args[i + 1] === "development" || args[i + 1] === "test")) {
          environment = args[i + 1] as SeedEnvironment;
          i++;
        }
        break;
      case "--truncate":
        truncate = true;
        break;
      case "--verbose":
        verbose = true;
        break;
      case "--help":
        help = true;
        break;
    }
  }

  return { environment, truncate, verbose, help };
}

function showUsage(): void {
  console.log(`
🌱 Seeder - Database Seeding Tool

Usage: bun seed [options]

Options:
  --env <environment>   Environment: development (default) or test
  --truncate            Truncate tables before seeding
  --verbose             Show verbose logging
  --help                Show this help message

Examples:
  bun seed                        Seed development data
  bun seed:dev                    Seed development data (verbose)
  bun seed:test                   Seed test data (verbose)
  bun seed:fresh                  Truncate + seed development data (verbose)
`);
}

async function confirmTruncate(): Promise<boolean> {
  const rl = createInterface({ input: process.stdin, output: process.stdout });

  return new Promise((resolve) => {
    rl.question(
      "\n⚠️  WARNING: This will truncate all tables. Are you sure? (yes/no): ",
      (answer) => {
        rl.close();
        resolve(answer.toLowerCase() === "yes");
      },
    );
  });
}

// Handle SIGINT for graceful shutdown
process.on("SIGINT", async () => {
  console.log("\n\n⚠️  Interrupted. Disconnecting database...");
  try {
    const { connectionManager } = await import("@repo/database");
    await connectionManager.disconnectAll();
  } catch {
    // Ignore disconnect errors on interrupt
  }
  process.exit(0);
});

async function main(): Promise<void> {
  const options = parseArgs();

  if (options.help) {
    showUsage();
    process.exit(0);
  }

  // Confirmation for truncate in development
  if (options.truncate && options.environment === "development") {
    const confirmed = await confirmTruncate();
    if (!confirmed) {
      console.log("Aborted.");
      process.exit(0);
    }
  }

  // Initialize database connection
  console.log("🔌 Connecting to database...");
  await initDatabase();
  console.log("✅ Database connected\n");

  // Create runner and register seeders
  const runner = new SeederRunner();
  runner.register(new UsersSeeder());

  // Run all seeders
  await runner.run(options);
}

main().catch((error) => {
  console.error("Fatal error:", error.message);
  process.exit(1);
});
