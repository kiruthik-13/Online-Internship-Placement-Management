import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import Jobs from "./Jobs";
import api from "../api/client";

vi.mock("../api/client", () => ({ default: { get: vi.fn() } }));

const job = {
  _id: "job-1",
  title: "Frontend Developer Intern",
  companyName: "Nimbus Labs",
  location: "Remote",
  mode: "remote",
  type: "internship",
  skillsRequired: ["React", "CSS"],
  deadline: "2027-01-15T00:00:00.000Z",
  status: "open",
};

describe("Jobs", () => {
  beforeEach(() => vi.clearAllMocks());

  it("renders jobs returned by the API", async () => {
    api.get.mockResolvedValue({ data: { jobs: [job] } });

    render(
      <MemoryRouter>
        <Jobs />
      </MemoryRouter>
    );

    expect(await screen.findByText("Frontend Developer Intern")).toBeInTheDocument();
    expect(screen.getByText("Nimbus Labs")).toBeInTheDocument();
    expect(screen.getByText("React")).toBeInTheDocument();
  });

  it("shows the empty state when there are no jobs", async () => {
    api.get.mockResolvedValue({ data: { jobs: [] } });

    render(
      <MemoryRouter>
        <Jobs />
      </MemoryRouter>
    );

    expect(await screen.findByText("No opportunities found")).toBeInTheDocument();
  });

  it("shows an error when the request fails", async () => {
    api.get.mockRejectedValue({ response: { data: { message: "Failed to load jobs" } } });

    render(
      <MemoryRouter>
        <Jobs />
      </MemoryRouter>
    );

    expect(await screen.findByText("Failed to load jobs")).toBeInTheDocument();
  });
});
