import { fetchStudents } from "../api/students";

describe("fetchStudents", () => {
  test("resolves with a non-empty list of students", async () => {
    const students = await fetchStudents();

    expect(students.length).toBeGreaterThan(0);
    expect(students[0]).toHaveProperty("id");
    expect(students[0]).toHaveProperty("name");
    expect(students[0]).toHaveProperty("department");
  });
});
