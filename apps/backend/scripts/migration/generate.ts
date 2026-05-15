/**
 * Migration Generator
 * Generates new migration files with proper naming convention and numbering.
 *
 * Usage: bun run scripts/migration/generate.ts --service <name> --name <name> [--template <type>]
 *
 * Options:
 *   --service <name>   Service name (required). Example: users, products
 *   --name <name>      Migration name in snake_case (required). Example: create_products_table
 *   --template <type>  Template type (optional, default: create-table)
 *                      Choices: create-table, alter-table, create-index, drop-table, custom
 *   --help             Show usage information
 */

import { existsSync, mkdirSync, readdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const MIGRATIONS_DIR = join(import.meta.dirname, "..", "..", "src");

const TEMPLATES = ["create-table", "alter-table", "create-index", "drop-table", "custom"] as const;
type Template = (typeof TEMPLATES)[number];

interface Args {
  service: string;
  name: string;
  template: Template;
  help: boolean;
}

function toSnakeCase(input: string): string {
  return input
    .replace(/\s+/g, "_")
    .replace(/([A-Z])/g, "_$1")
    .toLowerCase()
    .replace(/^_/, "")
    .replace(/_{2,}/g, "_");
}

function extractTableName(name: string): string {
  // If name starts with create_, alter_, drop_, extract the middle part
  const prefixes = ["create_", "alter_", "drop_"];
  for (const prefix of prefixes) {
    if (name.startsWith(prefix)) {
      return name.slice(prefix.length).replace(/_table$/, "");
    }
  }
  // Fallback: use the last meaningful word
  const parts = name.split("_");
  if (parts.length > 1) {
    return parts[parts.length - 1];
  }
  return name;
}

function parseArgs(): Args {
  const raw = process.argv.slice(2);
  const args: Args = {
    service: "",
    name: "",
    template: "create-table",
    help: false,
  };

  for (let i = 0; i < raw.length; i++) {
    switch (raw[i]) {
      case "--service": {
        args.service = raw[++i] || "";
        break;
      }
      case "--name": {
        args.name = raw[++i] || "";
        break;
      }
      case "--template": {
        const t = raw[++i] || "";
        if (TEMPLATES.includes(t as Template)) {
          args.template = t as Template;
        } else {
          console.error(`❌ Invalid template: "${t}". Valid options: ${TEMPLATES.join(", ")}`);
          process.exit(1);
        }
        break;
      }
      case "--help":
      case "-h": {
        args.help = true;
        break;
      }
    }
  }

  return args;
}

function showHelp(): void {
  console.log(`
📋 Migration Generator
======================

Generate a new Encore native SQL migration file.

Usage:
  bun migration:generate --service <name> --name <name> [--template <type>]

Options:
  --service <name>   Service name (required)
                     Example: users, products
  --name <name>      Migration name in snake_case (required)
                     Example: create_products_table
  --template <type>  Template type (optional, default: create-table)
                     Choices: ${TEMPLATES.join(", ")}

Examples:
  bun migration:generate --service products --name create_products_table
  bun migration:generate --service users --name add_phone_column --template alter-table
  bun migration:generate --service products --name add_products_search_index --template create-index
`);
}

function validateArgs(args: Args): void {
  if (args.help) {
    showHelp();
    process.exit(0);
  }

  if (!args.service) {
    console.error("❌ Error: --service is required");
    showHelp();
    process.exit(1);
  }

  if (!args.name) {
    console.error("❌ Error: --name is required");
    showHelp();
    process.exit(1);
  }

  // Validate service name (allows kebab-case, snake_case, lowercase, numbers)
  if (!/^[a-z0-9_-]+$/.test(args.service)) {
    console.error(
      `❌ Error: Service name must only contain lowercase letters, numbers, hyphens, and underscores. Got: "${args.service}"`,
    );
    process.exit(1);
  }

  // Convert name to snake_case automatically
  args.name = toSnakeCase(args.name);

  if (!/^[a-z0-9_]+$/.test(args.name)) {
    console.error(
      `❌ Error: Migration name must only contain lowercase letters, numbers, and underscores. Got: "${args.name}"`,
    );
    process.exit(1);
  }
}

function findNextNumber(servicePath: string): number {
  const migrationsDir = join(servicePath, "migrations");

  if (!existsSync(migrationsDir)) {
    mkdirSync(migrationsDir, { recursive: true });
    return 1;
  }

  const files = readdirSync(migrationsDir).filter((f) => f.endsWith(".up.sql"));
  if (files.length === 0) return 1;

  const nameRegex = /^(\d+)_(.+)\.up\.sql$/;
  let maxNum = 0;

  for (const file of files) {
    const match = file.match(nameRegex);
    if (match) {
      const num = Number.parseInt(match[1], 10);
      if (num > maxNum) maxNum = num;
    }
  }

  return maxNum + 1;
}

function getTemplateContent(
  template: Template,
  number: number,
  name: string,
  service: string,
): string {
  const timestamp = new Date().toISOString();
  const tableName = extractTableName(name);

  const header = `-- Migration: ${number}_${name}
-- Service: ${service}
-- Created at: ${timestamp}
-- Template: ${template}

`;

  switch (template) {
    case "create-table": {
      return `${header}CREATE TABLE IF NOT EXISTS ${tableName} (
  id          SERIAL PRIMARY KEY,
  -- TODO: Add your columns here
  created_at  TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
  updated_at  TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
  deleted_at  TIMESTAMP WITH TIME ZONE
);

-- TODO: Add indexes below
-- CREATE INDEX IF NOT EXISTS idx_${tableName}_column ON ${tableName}(column);
`;
    }

    case "alter-table": {
      return `${header}ALTER TABLE ${tableName}
  -- TODO: Add your alterations here
  -- ADD COLUMN column_name VARCHAR(255),
  -- DROP COLUMN column_name,
  -- ALTER COLUMN column_name TYPE INTEGER;
`;
    }

    case "create-index": {
      return `${header}-- TODO: Replace with your actual index definition
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_${tableName}_column
  ON ${tableName}(column);
`;
    }

    case "drop-table": {
      return `${header}-- WARNING: This will permanently delete the table and all its data.
-- Make sure you have a backup before running this migration.
DROP TABLE IF EXISTS ${tableName} CASCADE;
`;
    }

    case "custom": {
      return `${header}-- TODO: Write your custom SQL migration here
`;
    }

    default: {
      return `${header}-- TODO: Write your SQL migration here
`;
    }
  }
}

function main(): void {
  const args = parseArgs();
  validateArgs(args);

  const servicePath = join(MIGRATIONS_DIR, args.service);

  if (!existsSync(servicePath)) {
    console.error(
      `❌ Error: Service "${args.service}" does not exist at apps/backend/src/${args.service}/`,
    );
    process.exit(1);
  }

  const number = findNextNumber(servicePath);
  const filename = `${number}_${args.name}.up.sql`;
  const filePath = join(servicePath, "migrations", filename);

  // Check if file already exists
  if (existsSync(filePath)) {
    console.error(`❌ Error: Migration file already exists: ${filename}`);
    process.exit(1);
  }

  // Generate and write content
  const content = getTemplateContent(args.template, number, args.name, args.service);
  writeFileSync(filePath, content, "utf-8");

  console.log(`
✅ Migration file created successfully!

File: ${filePath}
Service: ${args.service}
Number: ${number}
Template: ${args.template}

Next steps:
1. Open the file and fill in your SQL
2. Run \`bun migration:validate\` to verify the file is valid
3. The migration will be applied automatically by Encore on next \`encore run\`
`);
}

main();
