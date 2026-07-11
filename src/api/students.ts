import type { Student, StudentInput } from "../types/student";
import type { PaginatedResponse } from "./client";
import { API_BASE_URL, apiFetch, ensureOkOrThrow, parseJsonOrThrow } from "./client";
import type { StudentResponse } from "../utils/studentMapper";
import { mapStudent } from "../utils/studentMapper";

const STUDENTS_ENDPOINT = `${API_BASE_URL}/students/`;

/** Fetches all students. */
export async function fetchStudents(): Promise<Student[]> {
  const response = await apiFetch(STUDENTS_ENDPOINT);
  const data =
    await parseJsonOrThrow<PaginatedResponse<StudentResponse>>(response);
  return data.results.map(mapStudent);
}

/** Fetches a single student by id. */
export async function fetchStudent(id: number): Promise<Student> {
  const response = await apiFetch(`${STUDENTS_ENDPOINT}${id}/`);
  const data = await parseJsonOrThrow<StudentResponse>(response);
  return mapStudent(data);
}

/** Creates a new student. */
export async function createStudent(input: StudentInput): Promise<Student> {
  const response = await apiFetch(STUDENTS_ENDPOINT, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      student_id: input.studentId,
      name: input.name,
      department: input.department,
    }),
  });
  const data = await parseJsonOrThrow<StudentResponse>(response);
  return mapStudent(data);
}

/** Deletes a student by id. */
export async function deleteStudent(id: number): Promise<void> {
  const response = await apiFetch(`${STUDENTS_ENDPOINT}${id}/`, {
    method: "DELETE",
  });
  await ensureOkOrThrow(response);
}
