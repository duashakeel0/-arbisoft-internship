import { fetchStudent, fetchStudents } from "../api/students";

function mockFetchResponse(body: unknown, ok = true): Response {
  return {
    ok,
    statusText: ok ? "OK" : "Not Found",
    json: async () => body,
  } as Response;
}

describe("fetchStudents", () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  test("maps the backend's snake_case response to the frontend Student shape", async () => {
    vi.spyOn(globalThis, "fetch").mockResolvedValue(
      mockFetchResponse({
        count: 1,
        next: null,
        previous: null,
        results: [
          {
            id: 1,
            student_id: "S101",
            name: "Ali Khan",
            department: "Computer Science",
          },
        ],
      }),
    );

    const students = await fetchStudents();

    expect(students).toEqual([
      {
        id: 1,
        studentId: "S101",
        name: "Ali Khan",
        department: "Computer Science",
      },
    ]);
  });

  test("throws a readable error when the request fails", async () => {
    vi.spyOn(globalThis, "fetch").mockResolvedValue(
      mockFetchResponse({ detail: "Not found." }, false),
    );

    await expect(fetchStudents()).rejects.toThrow("Not found.");
  });
});

describe("fetchStudent", () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  test("fetches and maps a single student by id", async () => {
    vi.spyOn(globalThis, "fetch").mockResolvedValue(
      mockFetchResponse({
        id: 2,
        student_id: "S102",
        name: "Sara Ahmed",
        department: "Software Engineering",
      }),
    );

    const student = await fetchStudent(2);

    expect(student).toEqual({
      id: 2,
      studentId: "S102",
      name: "Sara Ahmed",
      department: "Software Engineering",
    });
  });
});
