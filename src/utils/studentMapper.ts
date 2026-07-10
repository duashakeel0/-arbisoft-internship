import type { Student } from "../types/student";

// Shape DRF's StudentSerializer actually returns - snake_case, matching
// the Django model fields, not the frontend's naming convention.
export interface StudentResponse {
  id: number;
  student_id: string;
  name: string;
  department: string;
}

export function mapStudent(data: StudentResponse): Student {
  return {
    id: data.id,
    studentId: data.student_id,
    name: data.name,
    department: data.department,
  };
}
