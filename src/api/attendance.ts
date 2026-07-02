import type { AttendanceForm } from "../types/attendance";

export function markAttendanceApi(data: AttendanceForm): Promise<void> {
  return new Promise((resolve) => {
    setTimeout(() => {
      console.log("Attendance saved:", data);
      resolve();
    }, 500);
  });
}
