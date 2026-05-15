import { frontendEnv } from "@repo/env/frontend";
import { createApiClient } from "./client";

export const apiClient = createApiClient(frontendEnv.VITE_API_URL);
