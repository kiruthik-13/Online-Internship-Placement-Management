import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import { MemoryRouter, Routes, Route } from "react-router-dom";
import Login from "./Login";
import { useAuth } from "../context/AuthContext";

vi.mock("../context/AuthContext", () => ({ useAuth: vi.fn() }));

const renderLogin = () =>
  render(
    <MemoryRouter initialEntries={["/login"]}>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/student" element={<div>Student dashboard</div>} />
        <Route path="/recruiter" element={<div>Recruiter dashboard</div>} />
        <Route path="/admin" element={<div>Admin dashboard</div>} />
      </Routes>
    </MemoryRouter>
  );

const fillForm = () => {
  fireEvent.change(screen.getByPlaceholderText("you@example.com"), { target: { value: "student@demo.com" } });
  fireEvent.change(screen.getByPlaceholderText("Enter your password"), { target: { value: "secret123" } });
};

describe("Login", () => {
  beforeEach(() => vi.clearAllMocks());

  it("logs in and redirects to the student dashboard", async () => {
    const login = vi.fn().mockResolvedValue({ role: "student" });
    useAuth.mockReturnValue({ login });

    renderLogin();
    fillForm();
    fireEvent.click(screen.getByRole("button", { name: "Sign in" }));

    expect(await screen.findByText("Student dashboard")).toBeInTheDocument();
    expect(login).toHaveBeenCalledWith("student@demo.com", "secret123");
  });

  it("shows an error message when login fails", async () => {
    const login = vi.fn().mockRejectedValue({ response: { data: { message: "Invalid email or password" } } });
    useAuth.mockReturnValue({ login });

    renderLogin();
    fillForm();
    fireEvent.click(screen.getByRole("button", { name: "Sign in" }));

    expect(await screen.findByText("Invalid email or password")).toBeInTheDocument();
  });
});
