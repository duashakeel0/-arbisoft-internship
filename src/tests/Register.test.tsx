import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { MemoryRouter, Routes, Route } from "react-router-dom";
import toast from "react-hot-toast";

import Register from "../pages/Register";
import { AuthProvider } from "../context/AuthContext";
import * as authApi from "../api/auth";

vi.mock("react-hot-toast", () => ({
  default: { success: vi.fn(), error: vi.fn() },
}));

vi.mock("../api/auth", () => ({
  login: vi.fn(),
  register: vi.fn(),
}));

function renderRegister() {
  return render(
    <MemoryRouter initialEntries={["/register"]}>
      <AuthProvider>
        <Routes>
          <Route path="/register" element={<Register />} />
          <Route path="/login" element={<div>Login Page</div>} />
        </Routes>
      </AuthProvider>
    </MemoryRouter>,
  );
}

describe("Register", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    localStorage.clear();
  });

  test("shows validation errors when submitted empty", async () => {
    renderRegister();

    fireEvent.click(screen.getByRole("button", { name: /register/i }));

    expect(
      await screen.findByText("Username is required"),
    ).toBeInTheDocument();
    expect(
      await screen.findByText("Password is required"),
    ).toBeInTheDocument();
  });

  test("shows a validation error for a too-short password", async () => {
    renderRegister();

    fireEvent.change(screen.getByLabelText(/username/i), {
      target: { value: "alice" },
    });
    fireEvent.change(screen.getByLabelText(/password/i), {
      target: { value: "short" },
    });
    fireEvent.click(screen.getByRole("button", { name: /register/i }));

    expect(
      await screen.findByText("Password must be at least 8 characters"),
    ).toBeInTheDocument();
  });

  test("submits registration and redirects to login with a pending-approval message", async () => {
    vi.mocked(authApi.register).mockResolvedValue({
      detail: "Registration submitted. An admin will review your account before you can log in.",
    });

    renderRegister();

    fireEvent.change(screen.getByLabelText(/username/i), {
      target: { value: "alice" },
    });
    fireEvent.change(screen.getByLabelText(/password/i), {
      target: { value: "secret123" },
    });
    fireEvent.click(screen.getByRole("button", { name: /register/i }));

    await waitFor(() => {
      expect(screen.getByText("Login Page")).toBeInTheDocument();
    });
    expect(toast.success).toHaveBeenCalledWith(
      "Registration submitted. An admin will review your account before you can log in.",
    );
  });

  test("shows an error toast when the username is already taken", async () => {
    vi.mocked(authApi.register).mockRejectedValue(
      new Error("A user with that username already exists."),
    );

    renderRegister();

    fireEvent.change(screen.getByLabelText(/username/i), {
      target: { value: "taken" },
    });
    fireEvent.change(screen.getByLabelText(/password/i), {
      target: { value: "secret123" },
    });
    fireEvent.click(screen.getByRole("button", { name: /register/i }));

    await waitFor(() => {
      expect(toast.error).toHaveBeenCalledWith(
        "A user with that username already exists.",
      );
    });
  });
});
