import type { Student } from "../types/student";
import { API_BASE_URL, parseJsonOrThrow } from "./client";

// Shape DRF's StudentSerializer actually returns - snake_case, matching
// the Django model fields, not the frontend's naming convention.
interface StudentResponse {
  id: number;
  student_id: string;
  name: string;
  department: string;
}

function mapStudent(data: StudentResponse): Student {
  return {
    id: data.id,
    studentId: data.student_id,
    name: data.name,
    department: data.department,
  };
}

export async function fetchStudents(): Promise<Student[]> {
  const response = await fetch(`${API_BASE_URL}/students/`);
  const data = await parseJsonOrThrow<StudentResponse[]>(response);
  return data.map(mapStudent);
}

export async function fetchStudent(id: number): Promise<Student> {
  const response = await fetch(`${API_BASE_URL}/students/${id}/`);
  const data = await parseJsonOrThrow<StudentResponse>(response);
  return mapStudent(data);
}
