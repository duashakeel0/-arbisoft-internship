import { ATTENDANCE_STATUSES } from "../types/attendance";
import type { AttendanceRecord, AttendanceStatus } from "../types/attendance";

// Shape DRF's AttendanceRecordSerializer actually returns.
export interface AttendanceRecordResponse {
  id: number;
  student: number;
  date: string;
  status: string;
  marked_at: string;
}

function toAttendanceStatus(value: string): AttendanceStatus {
  if ((ATTENDANCE_STATUSES as readonly string[]).includes(value)) {
    return value as AttendanceStatus;
  }

  throw new Error(`Unknown attendance status received from API: "${value}"`);
}

export function mapRecord(data: AttendanceRecordResponse): AttendanceRecord {
  return {
    id: data.id,
    student: data.student,
    date: data.date,
    status: toAttendanceStatus(data.status),
    markedAt: data.marked_at,
  };
}
