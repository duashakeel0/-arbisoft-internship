export const ATTENDANCE_STATUSES = ["Present", "Absent", "Late"] as const;

export type AttendanceStatus = (typeof ATTENDANCE_STATUSES)[number];

export interface AttendanceForm {
  studentName: string;
  studentId: string;
  date: string;
  status: AttendanceStatus;
}
