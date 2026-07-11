import { render, screen } from "@testing-library/react";
import { MemoryRouter, Routes, Route } from "react-router-dom";

import AdminRoute from "../routes/AdminRoute";
import { AuthProvider } from "../context/AuthContext";
import { setTokens } from "../lib/tokenStorage";
import * as authApi from "../api/auth";
import type { UserAccount } from "../api/auth";

vi.mock("../api/auth", () => ({
  getMe: vi.fn(),
}));

function fakeUser(overrides: Partial<UserAccount>): UserAccount {
  return {
    id: 1,
    username: "someone",
    is_staff: false,
    is_active: true,
    date_joined: "2026-07-11T00:00:00Z",
    ...overrides,
  };
}

function renderWithRoute(initialEntry: string) {
  return render(
    <MemoryRouter initialEntries={[initialEntry]}>
      <AuthProvider>
        <Routes>
          <Route path="/login" element={<div>Login Page</div>} />
          <Route path="/" element={<div>Dashboard Page</div>} />
          <Route element={<AdminRoute />}>
            <Route path="/admin/approvals" element={<div>Approvals Page</div>} />
          </Route>
        </Routes>
      </AuthProvider>
    </MemoryRouter>,
  );
}

describe("AdminRoute", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    localStorage.clear();
  });

  test("redirects to /login when there's no token", () => {
    renderWithRoute("/admin/approvals");

    expect(screen.getByText("Login Page")).toBeInTheDocument();
  });

  test("redirects to / when authenticated but not an admin", async () => {
    vi.mocked(authApi.getMe).mockResolvedValue(fakeUser({ is_staff: false }));
    setTokens({ access: "token", refresh: "refresh" });

    renderWithRoute("/admin/approvals");

    expect(await screen.findByText("Dashboard Page")).toBeInTheDocument();
  });

  test("renders the approvals page for an admin", async () => {
    vi.mocked(authApi.getMe).mockResolvedValue(fakeUser({ is_staff: true }));
    setTokens({ access: "token", refresh: "refresh" });

    renderWithRoute("/admin/approvals");

    expect(await screen.findByText("Approvals Page")).toBeInTheDocument();
  });
});
