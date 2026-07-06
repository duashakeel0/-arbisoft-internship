export const ATTENDANCE_STATUSES = ["Present", "Absent", "Late"] as const;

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
