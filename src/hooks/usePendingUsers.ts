import { useQuery } from "@tanstack/react-query";

import { QUERY_KEYS } from "../constants/queryKeys";
import { fetchPendingUsers } from "../api/auth";

export function usePendingUsers() {
  return useQuery({
    queryKey: QUERY_KEYS.pendingUsers,
    queryFn: fetchPendingUsers,
  });
}
