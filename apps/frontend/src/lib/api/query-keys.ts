export const queryKeys = {
  health: {
    all: ["health"] as const,
    detail: () => [...queryKeys.health.all, "detail"] as const,
  },
} as const;
