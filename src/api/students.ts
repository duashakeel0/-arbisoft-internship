import type { Student } from "../types/student";

const mockStudents: Student[] = [
  { id: "S101", name: "Ali Khan", department: "Computer Science" },
  { id: "S102", name: "Sara Ahmed", department: "Software Engineering" },
  { id: "S103", name: "Bilal Hussain", department: "Computer Science" },
  { id: "S104", name: "Ayesha Tariq", department: "Data Science" },
  { id: "S105", name: "Hamza Malik", department: "Software Engineering" },
];

export function fetchStudents(): Promise<Student[]> {
  return new Promise((resolve) => {
    setTimeout(() => resolve(mockStudents), 500);
  });
}
