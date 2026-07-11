import { screen, fireEvent, waitFor } from "@testing-library/react";
import toast from "react-hot-toast";

import Approvals from "../pages/Approvals";
import * as authApi from "../api/auth";
import { renderWithQueryClient } from "./testUtils";

vi.mock("react-hot-toast", () => ({
  default: { success: vi.fn(), error: vi.fn() },
}));

vi.mock("../api/auth", () => ({
  fetchPendingUsers: vi.fn(),
  approveUser: vi.fn(),
}));

const pendingUsers = [
  {
    id: 1,
    username: "pendingTeacher1",
    is_staff: false,
    is_active: false,
    date_joined: "2026-07-11T00:00:00Z",
  },
];

function renderPage() {
  return renderWithQueryClient(<Approvals />);
}

describe("Approvals", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  test("shows an empty state when there are no pending users", async () => {
    vi.mocked(authApi.fetchPendingUsers).mockResolvedValue([]);

    renderPage();

    expect(
      await screen.findByText("No pending registrations."),
    ).toBeInTheDocument();
  });

  test("lists pending users and approves one", async () => {
    vi.mocked(authApi.fetchPendingUsers).mockResolvedValue(pendingUsers);
    vi.mocked(authApi.approveUser).mockResolvedValue({
      ...pendingUsers[0],
      is_active: true,
    });

    renderPage();

    expect(await screen.findByText("pendingTeacher1")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: /approve/i }));

    await waitFor(() => {
      expect(authApi.approveUser).toHaveBeenCalledWith(1, expect.anything());
    });
    await waitFor(() => {
      expect(toast.success).toHaveBeenCalledWith("User approved.");
    });
  });

  test("shows an error toast when approval fails", async () => {
    vi.mocked(authApi.fetchPendingUsers).mockResolvedValue(pendingUsers);
    vi.mocked(authApi.approveUser).mockRejectedValue(
      new Error("Failed to approve user."),
    );

    renderPage();

    expect(await screen.findByText("pendingTeacher1")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: /approve/i }));

    await waitFor(() => {
      expect(toast.error).toHaveBeenCalledWith("Failed to approve user.");
    });
  });
});
