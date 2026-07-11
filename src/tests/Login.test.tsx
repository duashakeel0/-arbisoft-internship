import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { MemoryRouter, Routes, Route } from "react-router-dom";
import toast from "react-hot-toast";

import Login from "../pages/Login";
import { AuthProvider } from "../context/AuthContext";
import * as authApi from "../api/auth";

vi.mock("react-hot-toast", () => ({
  default: { success: vi.fn(), error: vi.fn() },
}));

vi.mock("../api/auth", () => ({
  login: vi.fn(),
  register: vi.fn(),
  getMe: vi.fn().mockResolvedValue({ is_staff: false }),
}));

function renderLogin() {
  return render(
    <MemoryRouter initialEntries={["/login"]}>
      <AuthProvider>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/" element={<div>Dashboard Page</div>} />
        </Routes>
      </AuthProvider>
    </MemoryRouter>,
  );
}

describe("Login", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    localStorage.clear();
  });

  test("shows validation errors when submitted empty", async () => {
    renderLogin();

    fireEvent.click(screen.getByRole("button", { name: /log in/i }));

    expect(
      await screen.findByText("Username is required"),
    ).toBeInTheDocument();
    expect(
      await screen.findByText("Password is required"),
    ).toBeInTheDocument();
  });

  test("logs in and redirects to the dashboard on success", async () => {
    vi.mocked(authApi.login).mockResolvedValue({ access: "a1", refresh: "r1" });

    renderLogin();

    fireEvent.change(screen.getByLabelText(/username/i), {
      target: { value: "alice" },
    });
    fireEvent.change(screen.getByLabelText(/password/i), {
      target: { value: "secret123" },
    });
    fireEvent.click(screen.getByRole("button", { name: /log in/i }));

    await waitFor(() => {
      expect(screen.getByText("Dashboard Page")).toBeInTheDocument();
    });
    expect(toast.success).toHaveBeenCalledWith("Welcome back!");
  });

  test("shows an error toast on invalid credentials", async () => {
    vi.mocked(authApi.login).mockRejectedValue(
      new Error("No active account found with the given credentials"),
    );

    renderLogin();

    fireEvent.change(screen.getByLabelText(/username/i), {
      target: { value: "alice" },
    });
    fireEvent.change(screen.getByLabelText(/password/i), {
      target: { value: "wrong" },
    });
    fireEvent.click(screen.getByRole("button", { name: /log in/i }));

    await waitFor(() => {
      expect(toast.error).toHaveBeenCalledWith(
        "No active account found with the given credentials",
      );
    });
  });
});
