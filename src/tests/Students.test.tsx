import { screen, fireEvent, waitFor } from "@testing-library/react";
import toast from "react-hot-toast";
import Students from "../pages/Students";
import {
  createStudent,
  deleteStudent,
  fetchStudents,
} from "../api/students";
import { fetchAttendanceRecords } from "../api/attendance";
import { renderWithQueryClient } from "./testUtils";

vi.mock("react-hot-toast", () => ({
  default: { success: vi.fn(), error: vi.fn() },
}));

vi.mock("../api/students", () => ({
  fetchStudents: vi.fn(),
  createStudent: vi.fn(),
  deleteStudent: vi.fn(),
}));

vi.mock("../api/attendance", () => ({
  fetchAttendanceRecords: vi.fn(),
}));

const existingStudents = [
  {
    id: 1,
    studentId: "S101",
    name: "Ali Khan",
    department: "Computer Science",
  },
];

function renderPage() {
  return renderWithQueryClient(<Students />);
}

describe("Students", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(fetchStudents).mockResolvedValue(existingStudents);
    vi.mocked(fetchAttendanceRecords).mockResolvedValue([]);
  });

  test("shows validation errors when submitting the add-student form empty", async () => {
    renderPage();

    fireEvent.click(screen.getByRole("button", { name: /add student/i }));

    expect(
      await screen.findByText("Roll number is required"),
    ).toBeInTheDocument();
    expect(await screen.findByText("Name is required")).toBeInTheDocument();
    expect(
      await screen.findByText("Department is required"),
    ).toBeInTheDocument();
  });

  test("adds a new student and shows it in the table", async () => {
    vi.mocked(createStudent).mockResolvedValue({
      id: 2,
      studentId: "S104",
      name: "Zara Malik",
      department: "Data Science",
    });

    renderPage();

    await screen.findByRole("cell", { name: "Ali Khan" });

    fireEvent.change(screen.getByLabelText(/roll number/i), {
      target: { value: "S104" },
    });
    fireEvent.change(screen.getByLabelText(/^name$/i), {
      target: { value: "Zara Malik" },
    });
    fireEvent.change(screen.getByLabelText(/department/i), {
      target: { value: "Data Science" },
    });

    fireEvent.click(screen.getByRole("button", { name: /add student/i }));

    await waitFor(() => {
      expect(createStudent).toHaveBeenCalledWith(
        { studentId: "S104", name: "Zara Malik", department: "Data Science" },
        expect.anything(),
      );
    });

    await waitFor(() => {
      expect(toast.success).toHaveBeenCalledWith("Student added!");
    });
  });

  test("shows an error toast when the backend rejects a duplicate roll number", async () => {
    // A well-formatted roll number still gets rejected server-side (e.g.
    // it already belongs to another student) - this passes client-side
    // validation, so createStudent genuinely gets called.
    vi.mocked(createStudent).mockRejectedValue(
      new Error("student with this student id already exists."),
    );

    renderPage();

    await screen.findByRole("cell", { name: "Ali Khan" });

    fireEvent.change(screen.getByLabelText(/roll number/i), {
      target: { value: "S101" },
    });
    fireEvent.change(screen.getByLabelText(/^name$/i), {
      target: { value: "Zara Malik" },
    });
    fireEvent.change(screen.getByLabelText(/department/i), {
      target: { value: "Data Science" },
    });

    fireEvent.click(screen.getByRole("button", { name: /add student/i }));

    await waitFor(() => {
      expect(toast.error).toHaveBeenCalledWith(
        "student with this student id already exists.",
      );
    });
  });

  test("asks for confirmation and deletes the student when confirmed", async () => {
    vi.mocked(deleteStudent).mockResolvedValue(undefined);
    const confirmSpy = vi.spyOn(window, "confirm").mockReturnValue(true);

    renderPage();

    await screen.findByRole("cell", { name: "Ali Khan" });

    fireEvent.click(screen.getByRole("button", { name: /delete/i }));

    expect(confirmSpy).toHaveBeenCalledWith(
      "Remove Ali Khan (S101)? This will also delete their attendance history.",
    );

    await waitFor(() => {
      expect(deleteStudent).toHaveBeenCalledWith(1, expect.anything());
    });

    await waitFor(() => {
      expect(toast.success).toHaveBeenCalledWith("Student removed.");
    });
  });

  test("does not delete the student when confirmation is cancelled", async () => {
    vi.spyOn(window, "confirm").mockReturnValue(false);

    renderPage();

    await screen.findByRole("cell", { name: "Ali Khan" });

    fireEvent.click(screen.getByRole("button", { name: /delete/i }));

    expect(deleteStudent).not.toHaveBeenCalled();
  });
});
