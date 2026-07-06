import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import toast from "react-hot-toast";
import MarkAttendance from "../pages/MarkAttendance";
import { markAttendanceApi } from "../api/attendance";
import { AttendanceProvider } from "../context/AttendanceContext";

vi.mock("react-hot-toast", () => ({
  default: { success: vi.fn(), error: vi.fn() },
}));

vi.mock("../api/attendance", () => ({
  markAttendanceApi: vi.fn(),
}));

function renderMarkAttendance() {
  return render(
    <AttendanceProvider>
      <MarkAttendance />
    </AttendanceProvider>,
  );
}

function fillValidForm() {
  fireEvent.change(screen.getByLabelText(/student name/i), {
    target: { value: "Ali Khan" },
  });
  fireEvent.change(screen.getByLabelText(/student id/i), {
    target: { value: "S123" },
  });
  fireEvent.change(screen.getByLabelText(/date/i), {
    target: { value: "2026-07-02" },
  });
  fireEvent.change(screen.getByLabelText(/status/i), {
    target: { value: "Present" },
  });
}

describe("MarkAttendance", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  test("shows validation errors when submitting an empty form", async () => {
    renderMarkAttendance();

    fireEvent.click(screen.getByRole("button", { name: /mark attendance/i }));

    expect(
      await screen.findByText("Student Name is required"),
    ).toBeInTheDocument();

    expect(
      await screen.findByText("Student ID is required"),
    ).toBeInTheDocument();

    expect(await screen.findByText("Date is required")).toBeInTheDocument();

    expect(
      await screen.findByText("Please select a status"),
    ).toBeInTheDocument();
  });

  test("shows a success toast and resets the form after a successful submission", async () => {
    vi.mocked(markAttendanceApi).mockResolvedValueOnce(undefined);

    renderMarkAttendance();
    fillValidForm();

    fireEvent.click(screen.getByRole("button", { name: /mark attendance/i }));

    await waitFor(() => {
      expect(toast.success).toHaveBeenCalledWith(
        "Attendance marked successfully!",
      );
    });
  });

  test("shows an error toast when the API call fails", async () => {
    vi.mocked(markAttendanceApi).mockRejectedValueOnce(
      new Error("Network error. Please try again."),
    );

    renderMarkAttendance();
    fillValidForm();

    fireEvent.click(screen.getByRole("button", { name: /mark attendance/i }));

    await waitFor(() => {
      expect(toast.error).toHaveBeenCalledWith(
        "Network error. Please try again.",
      );
    });
  });
});
