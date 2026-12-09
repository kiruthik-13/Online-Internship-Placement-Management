import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, waitFor, act } from "@testing-library/react";
import { AuthProvider, useAuth } from "./AuthContext";
import api from "../api/client";

vi.mock("../api/client", () => ({ default: { get: vi.fn() } }));

function Probe() {
  const { user } = useAuth();
  return <div>{user ? `Signed in as ${user.name}` : "Signed out"}</div>;
}

describe("AuthContext", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    localStorage.clear();
  });

  it("restores the session from a saved token", async () => {
    localStorage.setItem("token", "valid-token");
    api.get.mockResolvedValue({ data: { user: { name: "Aarav Sharma", role: "student" } } });

    render(<AuthProvider><Probe /></AuthProvider>);

    expect(await screen.findByText("Signed in as Aarav Sharma")).toBeInTheDocument();
    expect(api.get).toHaveBeenCalledWith("/auth/me");
  });

  it("clears the session when a 401 event is dispatched", async () => {
    localStorage.setItem("token", "valid-token");
    api.get.mockResolvedValue({ data: { user: { name: "Aarav Sharma", role: "student" } } });

    render(<AuthProvider><Probe /></AuthProvider>);
    expect(await screen.findByText("Signed in as Aarav Sharma")).toBeInTheDocument();

    act(() => {
      window.dispatchEvent(new Event("auth:unauthorized"));
    });

    await waitFor(() => expect(screen.getByText("Signed out")).toBeInTheDocument());
  });

  it("starts signed out when no token is stored", async () => {
    render(<AuthProvider><Probe /></AuthProvider>);
    await waitFor(() => expect(screen.getByText("Signed out")).toBeInTheDocument());
    expect(api.get).not.toHaveBeenCalled();
  });
});
