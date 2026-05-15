/**
 * Migration Validator
 * Validates that all migration files follow Encore conventions:
 * - Format: {number}_{name}.up.sql
 * - Sequential numbers per service (no gaps)
 * - No duplicate numbers per service
 *
 * Usage: bun run scripts/migration/validate.ts
 */

import { existsSync, readdirSync } from "node:fs";
import { join } from "node:path";
const rootDir = join(import.meta.dirname, "..", "..");
const servicesDir = join(rootDir, "src");

interface MigrationResult {
  service: string;
  files: string[];
  numbers: number[];
  valid: boolean;
  errors: string[];
}

function validateService(servicePath: string, serviceName: string): MigrationResult {
  const result: MigrationResult = {
    service: serviceName,
    files: [],
    numbers: [],
    valid: true,
    errors: [],
  };

  const migrationsDir = join(servicePath, "migrations");

  if (!existsSync(migrationsDir)) {
    return result;
  }

  const files = readdirSync(migrationsDir).filter((f) => f.endsWith(".up.sql"));

  if (files.length === 0) {
    return result;
  }

  result.files = files.sort();

  // Validate naming convention and extract numbers
  const nameRegex = /^(\d+)_(.+)\.up\.sql$/;

  for (const file of files) {
    const match = file.match(nameRegex);

    if (!match) {
      result.valid = false;
      result.errors.push(`Invalid filename format: ${file} (expected: {number}_{name}.up.sql)`);
      continue;
    }

    const num = Number.parseInt(match[1], 10);
    result.numbers.push(num);
  }

  // Check for duplicate numbers
  const seen = new Set<number>();
  for (const num of result.numbers) {
    if (seen.has(num)) {
      result.valid = false;
      result.errors.push(`Duplicate migration number: ${num}`);
    }
    seen.add(num);
  }

  // Check for sequential numbering (no gaps)
  if (result.numbers.length > 0) {
    const sorted = [...result.numbers].sort((a, b) => a - b);
    for (let i = 0; i < sorted.length; i++) {
      const expected = i + 1;
      if (sorted[i] !== expected) {
        result.valid = false;
        result.errors.push(
          `Non-sequential migration numbers: expected ${expected} but found ${sorted[i]}. ` +
            `Numbers found: [${sorted.join(", ")}]`,
        );
        break;
      }
    }
  }

  return result;
}

function main(): void {
  console.log("🔍 Migration Validation");
  console.log("=======================\n");

  const services = readdirSync(servicesDir).filter((name) => {
    const servicePath = join(servicesDir, name);
    const migrationsPath = join(servicePath, "migrations");
    return existsSync(servicePath) && existsSync(migrationsPath);
  });

  const results: MigrationResult[] = [];
  let totalValid = 0;
  let totalInvalid = 0;
  let totalFiles = 0;

  for (const serviceName of services) {
    const servicePath = join(servicesDir, serviceName);
    const result = validateService(servicePath, serviceName);
    results.push(result);
    totalFiles += result.files.length;

    if (result.valid) {
      totalValid++;
      console.log(`✅ ${result.service}: ${result.files.length} migration(s) — valid`);
    } else {
      totalInvalid++;
      console.log(`❌ ${result.service}: ${result.files.length} migration(s) — INVALID`);
      for (const err of result.errors) {
        console.log(`     • ${err}`);
      }
    }
  }

  console.log("\n📊 Summary:");
  console.log(`   Total services with migrations: ${results.length}`);
  console.log(`   Total migration files: ${totalFiles}`);
  console.log(`   Valid: ${totalValid} | Invalid: ${totalInvalid}`);

  if (totalInvalid > 0 || totalFiles === 0) {
    console.log("\n❌ Validation FAILED");
    process.exit(1);
  }

  console.log("\n✅ Validation PASSED");
}

main();
