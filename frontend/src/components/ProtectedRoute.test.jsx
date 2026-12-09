import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen } from "@testing-library/react";
import { MemoryRouter, Routes, Route } from "react-router-dom";
import ProtectedRoute from "./ProtectedRoute";
import { useAuth } from "../context/AuthContext";

vi.mock("../context/AuthContext", () => ({ useAuth: vi.fn() }));

const renderRoute = (user, roles) => {
  useAuth.mockReturnValue({ user, loading: false });
  return render(
    <MemoryRouter initialEntries={["/private"]}>
      <Routes>
        <Route path="/" element={<div>Home page</div>} />
        <Route path="/login" element={<div>Login page</div>} />
        <Route
          path="/private"
          element={<ProtectedRoute roles={roles}><div>Private content</div></ProtectedRoute>}
        />
      </Routes>
    </MemoryRouter>
  );
};

describe("ProtectedRoute", () => {
  beforeEach(() => vi.clearAllMocks());

  it("shows a loader while auth is loading", () => {
    useAuth.mockReturnValue({ user: null, loading: true });
    render(
      <MemoryRouter>
        <ProtectedRoute><div>Private content</div></ProtectedRoute>
      </MemoryRouter>
    );
    expect(screen.getByRole("status")).toHaveTextContent("Loading...");
  });

  it("redirects guests to login", () => {
    renderRoute(null);
    expect(screen.getByText("Login page")).toBeInTheDocument();
  });

  it("redirects users without the required role", () => {
    renderRoute({ role: "student" }, ["admin"]);
    expect(screen.getByText("Home page")).toBeInTheDocument();
  });

  it("renders children for an authorized user", () => {
    renderRoute({ role: "student" }, ["student"]);
    expect(screen.getByText("Private content")).toBeInTheDocument();
  });
});
