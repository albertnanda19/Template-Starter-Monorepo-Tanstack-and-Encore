/**
 * Migration Lister
 * Lists all migration files across all services in a tree format.
 *
 * Usage: bun run scripts/migration/list.ts
 */

import { existsSync, readdirSync } from "node:fs";
import { join } from "node:path";

const rootDir = join(import.meta.dirname, "..", "..");
const servicesDir = join(rootDir, "src");

interface MigrationFile {
  filename: string;
  number: number;
}

interface ServiceInfo {
  name: string;
  migrations: MigrationFile[];
}

function main(): void {
  console.log("📁 Migration Files");
  console.log("=".repeat(50));
  console.log("");

  const services = readdirSync(servicesDir).filter((name) => {
    const servicePath = join(servicesDir, name);
    const migrationsPath = join(servicePath, "migrations");
    return existsSync(servicePath) && existsSync(migrationsPath);
  });

  const nameRegex = /^(\d+)_(.+)\.up\.sql$/;
  const allServices: ServiceInfo[] = [];
  let totalFiles = 0;

  for (const serviceName of services) {
    const migrationsDir = join(servicesDir, serviceName, "migrations");
    const files = readdirSync(migrationsDir)
      .filter((f) => f.endsWith(".up.sql"))
      .sort((a, b) => {
        const ma = a.match(nameRegex);
        const mb = b.match(nameRegex);
        if (ma && mb) {
          return Number.parseInt(ma[1], 10) - Number.parseInt(mb[1], 10);
        }
        return a.localeCompare(b);
      });

    const migrations: MigrationFile[] = [];
    for (const file of files) {
      const match = file.match(nameRegex);
      if (match) {
        migrations.push({
          filename: file,
          number: Number.parseInt(match[1], 10),
        });
      }
    }

    allServices.push({ name: serviceName, migrations });
    totalFiles += migrations.length;
  }

  // Display in flat list format (matching spec)
  for (let i = 0; i < allServices.length; i++) {
    const svc = allServices[i];

    if (svc.migrations.length === 0) {
      console.log(`Service: ${svc.name} (no migrations)`);
    } else {
      const plural = svc.migrations.length !== 1 ? "s" : "";
      console.log(`Service: ${svc.name} (${svc.migrations.length} migration${plural})`);

      for (let j = 0; j < svc.migrations.length; j++) {
        const mig = svc.migrations[j];
        const isLastFile = j === svc.migrations.length - 1;
        const fileBranch = isLastFile ? "└── " : "├── ";
        console.log(`${fileBranch}${mig.filename}`);
      }
    }
  }

  // Summary line
  console.log("");
  console.log("=".repeat(50));
  const servicesWithMigrations = allServices.filter((s) => s.migrations.length > 0).length;
  const pluralSvc = servicesWithMigrations !== 1 ? "s" : "";
  const pluralMig = totalFiles !== 1 ? "s" : "";
  console.log(
    `Total: ${servicesWithMigrations} service${pluralSvc}, ${totalFiles} migration${pluralMig}`,
  );
}

main();
