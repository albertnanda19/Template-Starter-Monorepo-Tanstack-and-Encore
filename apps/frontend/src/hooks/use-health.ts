import { useQuery } from "@tanstack/react-query";
import { apiClient } from "../lib/api";
import { queryKeys } from "../lib/api/query-keys";

export function useHealth() {
  return useQuery({
    queryKey: queryKeys.health.detail(),
    queryFn: () => apiClient.health.check(),
  });
}
