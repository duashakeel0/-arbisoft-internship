import { render, screen } from "@testing-library/react";
import { MemoryRouter, Routes, Route } from "react-router-dom";

import ProtectedRoute from "../routes/ProtectedRoute";
import { AuthProvider } from "../context/AuthContext";
import { setTokens } from "../lib/tokenStorage";

vi.mock("../api/auth", () => ({
  getMe: vi.fn().mockResolvedValue({ is_staff: false }),
}));

function renderWithRoute(initialEntry: string) {
  return render(
    <MemoryRouter initialEntries={[initialEntry]}>
      <AuthProvider>
        <Routes>
          <Route path="/login" element={<div>Login Page</div>} />
          <Route element={<ProtectedRoute />}>
            <Route path="/" element={<div>Protected Content</div>} />
          </Route>
        </Routes>
      </AuthProvider>
    </MemoryRouter>,
  );
}

describe("ProtectedRoute", () => {
  beforeEach(() => {
    localStorage.clear();
  });

  test("redirects to /login when there's no token", () => {
    renderWithRoute("/");

    expect(screen.getByText("Login Page")).toBeInTheDocument();
    expect(screen.queryByText("Protected Content")).not.toBeInTheDocument();
  });

  test("renders the protected content when a token exists", () => {
    setTokens({ access: "some-token", refresh: "some-refresh" });

    renderWithRoute("/");

    expect(screen.getByText("Protected Content")).toBeInTheDocument();
  });
});
