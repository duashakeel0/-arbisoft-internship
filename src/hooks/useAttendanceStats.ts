import { useMemo } from "react";

import type { AttendanceRecord } from "../context/attendance-context";

export interface AttendanceStats {
  total: number;
  present: number;
  absent: number;
  late: number;
}

// Reusable logic extracted out of Dashboard: turns a list of attendance
// records into the counts the dashboard cards need, recomputed only when
// the records actually change.
export function useAttendanceStats(
  records: AttendanceRecord[],
): AttendanceStats {
  return useMemo(() => {
    return records.reduce<AttendanceStats>(
      (stats, record) => {
        stats.total += 1;
        if (record.status === "Present") stats.present += 1;
        else if (record.status === "Absent") stats.absent += 1;
        else if (record.status === "Late") stats.late += 1;
        return stats;
      },
      { total: 0, present: 0, absent: 0, late: 0 },
    );
  }, [records]);
}
