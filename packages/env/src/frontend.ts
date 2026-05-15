import { createEnv } from "@t3-oss/env-core";
import { z } from "zod/v4";

export const frontendEnv = createEnv({
  clientPrefix: "VITE_",
  client: {
    VITE_API_URL: z.string().url().default("http://localhost:4000"),
    VITE_APP_NAME: z.string().min(1).default("My App"),
  },
  runtimeEnv: import.meta.env,
});
