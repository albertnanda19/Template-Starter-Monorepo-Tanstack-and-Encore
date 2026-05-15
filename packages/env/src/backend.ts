import { createEnv } from "@t3-oss/env-core";
import { z } from "zod/v4";

export const backendEnv = createEnv({
  server: {
    NODE_ENV: z.enum(["development", "production", "test"]).default("development"),
    PORT: z
      .string()
      .default("4000")
      .transform((val) => Number(val)),
    CORS_ORIGIN: z.string().url().default("http://localhost:3000"),

    // ── PostgreSQL ────────────────────────────────
    POSTGRES_HOST: z.string().default("localhost"),
    POSTGRES_PORT: z
      .string()
      .default("5432")
      .transform((val) => Number(val)),
    POSTGRES_USER: z.string().default("postgres"),
    POSTGRES_PASSWORD: z.string().default("postgres"),
    POSTGRES_DB: z.string().default("appdb"),
    POSTGRES_SSL: z.string().default("false"),

    // ── Redis ────────────────────────────────────
    REDIS_HOST: z.string().default("localhost"),
    REDIS_PORT: z
      .string()
      .default("6379")
      .transform((val) => Number(val)),
    REDIS_PASSWORD: z.string().optional(),
  },
  runtimeEnv: process.env,
});
