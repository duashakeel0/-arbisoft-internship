import type { AttendanceForm } from "../types/attendance";

function wait(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export async function markAttendanceApi(data: AttendanceForm): Promise<void> {
  await wait(500);
  console.log("Attendance saved:", data);
}
