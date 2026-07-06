import { screen, fireEvent, waitFor } from "@testing-library/react";
import toast from "react-hot-toast";
import MarkAttendance from "../pages/MarkAttendance";
import { fetchStudents } from "../api/students";
import {
  createAttendanceRecord,
  deleteAttendanceRecord,
  fetchAttendanceRecord,
  fetchAttendanceRecords,
} from "../api/attendance";
import { renderWithQueryClient } from "./testUtils";

vi.mock("react-hot-toast", () => ({
  default: { success: vi.fn(), error: vi.fn() },
}));

vi.mock("../api/students", () => ({
  fetchStudents: vi.fn(),
}));

vi.mock("../api/attendance", () => ({
  fetchAttendanceRecords: vi.fn(),
  fetchAttendanceRecord: vi.fn(),
  createAttendanceRecord: vi.fn(),
  updateAttendanceRecord: vi.fn(),
  deleteAttendanceRecord: vi.fn(),
}));

const mockStudents = [
  {
    id: 1,
    studentId: "S101",
    name: "Ali Khan",
    department: "Computer Science",
  },
  {
    id: 2,
    studentId: "S102",
    name: "Sara Ahmed",
    department: "Software Engineering",
  },
];

function renderPage() {
  return renderWithQueryClient(<MarkAttendance />);
}

describe("MarkAttendance", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(fetchStudents).mockResolvedValue(mockStudents);
    vi.mocked(fetchAttendanceRecords).mockResolvedValue([]);
  });

  test("shows validation errors when submitting without a student or status", async () => {
    renderPage();

    await screen.findByLabelText(/student/i);

    fireEvent.click(screen.getByRole("button", { name: /mark attendance/i }));

    expect(
      await screen.findByText("Please select a student"),
    ).toBeInTheDocument();
    expect(
      await screen.findByText("Please select a status"),
    ).toBeInTheDocument();
  });

  test("creates an attendance record and shows a success toast", async () => {
    vi.mocked(createAttendanceRecord).mockResolvedValue({
      id: 1,
      student: 1,
      date: "2026-07-06",
      status: "Present",
      markedAt: "2026-07-06T00:00:00Z",
    });

    renderPage();

    await screen.findByLabelText(/student/i);

    fireEvent.change(screen.getByLabelText(/student/i), {
      target: { value: "1" },
    });
    fireEvent.change(screen.getByLabelText(/date/i), {
      target: { value: "2026-07-06" },
    });
    fireEvent.change(screen.getByLabelText(/status/i), {
      target: { value: "Present" },
    });

    fireEvent.click(screen.getByRole("button", { name: /mark attendance/i }));

    await waitFor(() => {
      expect(createAttendanceRecord).toHaveBeenCalledWith(
        { student: 1, date: "2026-07-06", status: "Present" },
        expect.anything(),
      );
    });

    await waitFor(() => {
      expect(toast.success).toHaveBeenCalledWith(
        "Attendance marked successfully!",
      );
    });
  });

  test("shows an error toast when creation fails", async () => {
    vi.mocked(createAttendanceRecord).mockRejectedValue(
      new Error(
        "An attendance record already exists for this student on this date.",
      ),
    );

    renderPage();

    await screen.findByLabelText(/student/i);

    fireEvent.change(screen.getByLabelText(/student/i), {
      target: { value: "1" },
    });
    fireEvent.change(screen.getByLabelText(/date/i), {
      target: { value: "2026-07-06" },
    });
    fireEvent.change(screen.getByLabelText(/status/i), {
      target: { value: "Present" },
    });

    fireEvent.click(screen.getByRole("button", { name: /mark attendance/i }));

    await waitFor(() => {
      expect(toast.error).toHaveBeenCalledWith(
        "An attendance record already exists for this student on this date.",
      );
    });
  });

  test("lists existing attendance records and allows deleting one", async () => {
    vi.mocked(fetchAttendanceRecords).mockResolvedValue([
      { id: 5, student: 1, date: "2026-07-06", status: "Present", markedAt: "" },
    ]);
    vi.mocked(deleteAttendanceRecord).mockResolvedValue(undefined);

    renderPage();

    expect(await screen.findByRole("cell", { name: "S101 - Ali Khan" })).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: /delete/i }));

    await waitFor(() => {
      expect(deleteAttendanceRecord).toHaveBeenCalledWith(5, expect.anything());
    });
  });

  test("editing a record fetches its detail and switches to update mode", async () => {
    vi.mocked(fetchAttendanceRecords).mockResolvedValue([
      { id: 5, student: 1, date: "2026-07-06", status: "Present", markedAt: "" },
    ]);
    vi.mocked(fetchAttendanceRecord).mockResolvedValue({
      id: 5,
      student: 1,
      date: "2026-07-06",
      status: "Present",
      markedAt: "",
    });

    renderPage();

    await screen.findByRole("cell", { name: "S101 - Ali Khan" });

    fireEvent.click(screen.getByRole("button", { name: /edit/i }));

    expect(
      await screen.findByRole("heading", { name: /update attendance/i }),
    ).toBeInTheDocument();
    expect(fetchAttendanceRecord).toHaveBeenCalledWith(5);
  });
});
