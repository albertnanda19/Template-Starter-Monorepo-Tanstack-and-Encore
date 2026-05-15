import type { KnipConfig } from "knip";

const config: KnipConfig = {
  project: ["**/*.ts", "**/*.tsx"],
  ignore: [
    "**/*.test.ts",
    "**/*.test.tsx",
    "**/*.spec.ts",
    "**/vitest.config.ts",
    "**/playwright.config.ts",
    "apps/frontend/src/components/icons/types.ts",
    "**/sentry.ts",
  ],
  ignoreDependencies: [
    "@repo/*",
    // Frontend — pre-installed template deps
    "@tanstack/react-router-ssr-query",
    "lucide-react",
    "tailwindcss",
    "@tailwindcss/typography",
    "shadcn",
    // Backend
    "pino-pretty",
    // Packages
    "@biomejs/biome",
    "@types/react-dom",
    "react-dom",
    // Config files
    "@commitlint/types",
  ],
  ignoreBinaries: ["tsc"],
  workspaces: {
    "apps/frontend": {
      entry: [
        "src/router.tsx",
        "src/routes/**/*.tsx",
        "src/components/**/*.tsx",
        "src/lib/**/*.ts",
        "src/main.tsx",
      ],
      project: ["src/**/*.ts", "src/**/*.tsx"],
    },
    "apps/backend": {
      entry: ["src/index.ts", "src/lib/**/*.ts"],
      project: ["src/**/*.ts"],
    },
    "packages/ui": {
      entry: ["src/index.ts"],
      project: ["src/**/*.ts", "src/**/*.tsx"],
    },
    "packages/utils": {
      entry: ["src/index.ts"],
      project: ["src/**/*.ts"],
    },
    "packages/logger": {
      entry: ["src/index.ts"],
      project: ["src/**/*.ts"],
    },
    "packages/env": {
      entry: ["src/index.ts"],
      project: ["src/**/*.ts"],
    },
    "packages/api-types": {
      entry: ["src/index.ts"],
      project: ["src/**/*.ts"],
    },
  },
};

export default config;
