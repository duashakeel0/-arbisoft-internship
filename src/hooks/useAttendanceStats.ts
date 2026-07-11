import { useMemo } from "react";

import { ATTENDANCE_STATUS } from "../types/attendance";
import type { AttendanceRecord } from "../types/attendance";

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
    return (records ?? []).reduce<AttendanceStats>(
      (stats, record) => {
        stats.total += 1;

        switch (record.status) {
          case ATTENDANCE_STATUS.PRESENT:
            stats.present += 1;
            break;
          case ATTENDANCE_STATUS.ABSENT:
            stats.absent += 1;
            break;
          case ATTENDANCE_STATUS.LATE:
            stats.late += 1;
            break;
        }

        return stats;
      },
      { total: 0, present: 0, absent: 0, late: 0 },
    );
  }, [records]);
}
