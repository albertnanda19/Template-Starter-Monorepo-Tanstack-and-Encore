import react from "@vitejs/plugin-react";
import { defineConfig } from "vitest/config";

const srcDir = new URL("./src", import.meta.url).pathname;

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      "@": srcDir,
      "#": srcDir,
    },
  },
  test: {
    environment: "jsdom",
    globals: true,
    setupFiles: ["./src/test/setup.ts"],
    coverage: {
      provider: "v8",
      reporter: ["text", "json", "html", "lcov"],
      reportsDirectory: "./coverage",
      thresholds: {
        statements: 80,
        branches: 80,
        functions: 80,
        lines: 80,
      },
      include: ["src/hooks/**", "src/lib/api/**"],
      exclude: [
        "src/test/**",
        "src/mocks/**",
        "src/main.tsx",
        "src/lib/api/client.ts",
        "**/*.config.*",
      ],
    },
  },
});
