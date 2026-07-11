import { render, screen } from "@testing-library/react";
import { BrowserRouter } from "react-router-dom";
import Navbar from "../layouts/Navbar";
import { AuthProvider } from "../context/AuthContext";

function renderNavbar() {
  return render(
    <BrowserRouter>
      <AuthProvider>
        <Navbar />
      </AuthProvider>
    </BrowserRouter>,
  );
}

describe("Navbar", () => {
  beforeEach(() => {
    localStorage.clear();
  });

  test("renders CampusHub title", () => {
    renderNavbar();

    expect(screen.getByText("CampusHub")).toBeInTheDocument();
  });

  test("renders navigation links", () => {
    renderNavbar();

    expect(screen.getByText("Dashboard")).toBeInTheDocument();
    expect(screen.getByText("Students")).toBeInTheDocument();
    expect(screen.getByText("Attendance")).toBeInTheDocument();
  });

  test("shows Login/Register links when logged out", () => {
    renderNavbar();

    expect(screen.getByText("Login")).toBeInTheDocument();
    expect(screen.getByText("Register")).toBeInTheDocument();
  });
});
