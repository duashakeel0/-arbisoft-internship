import { useQuery } from "@tanstack/react-query";

import { QUERY_KEYS } from "../constants/queryKeys";
import { fetchAttendanceRecord, fetchAttendanceRecords } from "../api/attendance";

export function useAttendanceRecords() {
  return useQuery({
    queryKey: QUERY_KEYS.records,
    queryFn: fetchAttendanceRecords,
  });
}

// Fetches the single record fresh (the "detail" endpoint) instead of
// just reusing whatever's already in the list query's cache.
export function useAttendanceRecord(id: number | null) {
  return useQuery({
    queryKey: QUERY_KEYS.record(id ?? -1),
    queryFn: () => fetchAttendanceRecord(id!),
    enabled: id !== null,
  });
}
