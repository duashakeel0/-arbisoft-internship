import type { Student } from "../types/student";
import { mockStudents } from "../mocks/students";

function wait(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export async function fetchStudents(): Promise<Student[]> {
  await wait(500);
  return mockStudents;
}
