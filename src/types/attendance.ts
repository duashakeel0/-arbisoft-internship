// Single source of truth for attendance status values - mirrors the
// backend's AttendanceRecord.Status TextChoices enum.
export const ATTENDANCE_STATUS = {
  PRESENT: "Present",
  ABSENT: "Absent",
  LATE: "Late",
} as const;

export const ATTENDANCE_STATUSES = Object.values(ATTENDANCE_STATUS);

export type AttendanceStatus = (typeof ATTENDANCE_STATUSES)[number];

export interface AttendanceRecord {
  id: number;
  student: number;
  date: string;
  status: AttendanceStatus;
  markedAt: string;
}

export interface AttendanceRecordInput {
  student: number;
  date: string;
  status: AttendanceStatus;
}
