import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import { MemoryRouter, Routes, Route } from "react-router-dom";
import Layout from "./Layout";
import { useAuth } from "../context/AuthContext";

vi.mock("../context/AuthContext", () => ({ useAuth: vi.fn() }));

const renderLayout = () =>
  render(
    <MemoryRouter initialEntries={["/"]}>
      <Routes>
        <Route element={<Layout />}>
          <Route path="/" element={<div>Public page</div>} />
        </Route>
      </Routes>
    </MemoryRouter>
  );

describe("Layout", () => {
  beforeEach(() => vi.clearAllMocks());

  it("shows login and register links for guests", () => {
    useAuth.mockReturnValue({ user: null, logout: vi.fn() });
    renderLayout();

    expect(screen.getByText("Log in")).toBeInTheDocument();
    expect(screen.getByText("Get started")).toBeInTheDocument();
    expect(screen.queryByText("Dashboard")).not.toBeInTheDocument();
  });

  it("shows authenticated navigation and logs out", () => {
    const logout = vi.fn();
    useAuth.mockReturnValue({ user: { name: "Aarav Sharma", role: "student" }, logout });
    renderLayout();

    expect(screen.getByText("Aarav Sharma")).toBeInTheDocument();
    expect(screen.getByText("Dashboard")).toBeInTheDocument();
    expect(screen.getByText("Notifications")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Log out" }));
    expect(logout).toHaveBeenCalledTimes(1);
  });
});
