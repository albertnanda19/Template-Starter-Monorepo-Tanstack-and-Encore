/**
 * Migration Status
 * Shows the current migration status by comparing applied migrations
 * (from migration_log table) against migration files on disk.
 *
 * Usage: bun run scripts/migration/status.ts
 */

import { existsSync, readdirSync } from "node:fs";
import { join } from "node:path";

const rootDir = join(import.meta.dirname, "..", "..");
const servicesDir = join(rootDir, "src");

interface MigrationFile {
  filename: string;
  number: number;
  description: string;
}

interface AppliedMigration {
  filename: string;
  appliedAt: string;
}

interface ServiceMigrations {
  service: string;
  files: MigrationFile[];
  applied: AppliedMigration[];
  pending: MigrationFile[];
}

async function main(): Promise<void> {
  console.log("📋 Migration Status");
  console.log("===================\n");

  // Scan migration files on disk
  const services = readdirSync(servicesDir).filter((name) => {
    const servicePath = join(servicesDir, name);
    const migrationsPath = join(servicePath, "migrations");
    return existsSync(servicePath) && existsSync(migrationsPath);
  });

  const nameRegex = /^(\d+)_(.+)\.up\.sql$/;
  const allServiceMigrations: ServiceMigrations[] = [];

  for (const serviceName of services) {
    const migrationsDir = join(servicesDir, serviceName, "migrations");
    const files = readdirSync(migrationsDir)
      .filter((f) => f.endsWith(".up.sql"))
      .sort();

    const migrationFiles: MigrationFile[] = [];

    for (const file of files) {
      const match = file.match(nameRegex);
      if (match) {
        migrationFiles.push({
          filename: file,
          number: Number.parseInt(match[1], 10),
          description: match[2].replace(/_/g, " "),
        });
      }
    }

    allServiceMigrations.push({
      service: serviceName,
      files: migrationFiles,
      applied: [],
      pending: [...migrationFiles], // Default: all pending (no DB connection)
    });
  }

  // Try to connect to database and query migration_log
  try {
    // Dynamic import to avoid crash if not configured
    const { Pool } = await import("pg");

    const pool = new Pool({
      host: process.env.POSTGRES_HOST || "localhost",
      port: Number.parseInt(process.env.POSTGRES_PORT || "5432", 10),
      user: process.env.POSTGRES_USER || "postgres",
      password: process.env.POSTGRES_PASSWORD || "postgres",
      database: process.env.POSTGRES_DB || "appdb",
      connectionTimeoutMillis: 5000,
    });

    const client = await pool.connect();

    try {
      // Check if migration_log table exists
      const tableCheck = await client.query(
        `SELECT EXISTS (
          SELECT FROM information_schema.tables
          WHERE table_name = 'migration_log'
        )`,
      );

      if (tableCheck.rows[0].exists) {
        const result = await client.query(
          "SELECT service, filename, applied_at FROM migration_log ORDER BY service, applied_at",
        );

        for (const row of result.rows) {
          const svc = allServiceMigrations.find((s) => s.service === row.service);
          if (svc) {
            svc.applied.push({
              filename: row.filename,
              appliedAt: new Date(row.applied_at).toISOString(),
            });
            svc.pending = svc.pending.filter((f) => f.filename !== row.filename);
          }
        }
      } else {
        console.log("⚠️  migration_log table does not exist yet.\n");
      }
    } finally {
      client.release();
    }

    await pool.end();
  } catch (_err) {
    console.log("⚠️  Could not connect to database. Showing file status only.\n");
  }

  // Display results
  let totalFiles = 0;
  let totalApplied = 0;
  let totalPending = 0;

  for (const svc of allServiceMigrations) {
    if (svc.files.length === 0) continue;

    console.log(`📁 ${svc.service}/`);
    totalFiles += svc.files.length;
    totalApplied += svc.applied.length;
    totalPending += svc.pending.length;

    for (const file of svc.files) {
      const applied = svc.applied.find((a) => a.filename === file.filename);
      if (applied) {
        const date = new Date(applied.appliedAt).toLocaleString();
        console.log(`   ✅ ${file.filename} — applied at ${date}`);
      } else {
        console.log(`   ⏳ ${file.filename} — pending`);
      }
    }
    console.log("");
  }

  console.log("📊 Summary:");
  console.log(`   Total migration files: ${totalFiles}`);
  console.log(`   Applied: ${totalApplied}`);
  console.log(`   Pending: ${totalPending}`);
}

main().catch((err) => {
  console.error("Error:", err.message);
  process.exit(1);
});
