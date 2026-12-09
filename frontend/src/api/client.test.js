import { describe, it, expect, beforeEach, vi } from "vitest";
import { handleResponseError } from "./client";

const makeError = (status, url) => ({ response: { status }, config: { url } });

describe("api response interceptor", () => {
  beforeEach(() => {
    localStorage.clear();
    vi.restoreAllMocks();
  });

  it("clears the token and emits an event on 401", async () => {
    localStorage.setItem("token", "expired-token");
    const listener = vi.fn();
    window.addEventListener("auth:unauthorized", listener);

    await handleResponseError(makeError(401, "/jobs")).catch(() => {});

    expect(localStorage.getItem("token")).toBeNull();
    expect(listener).toHaveBeenCalledTimes(1);
    window.removeEventListener("auth:unauthorized", listener);
  });

  it("keeps the token for a failed login attempt", async () => {
    localStorage.setItem("token", "existing-token");
    const listener = vi.fn();
    window.addEventListener("auth:unauthorized", listener);

    await handleResponseError(makeError(401, "/auth/login")).catch(() => {});

    expect(localStorage.getItem("token")).toBe("existing-token");
    expect(listener).not.toHaveBeenCalled();
    window.removeEventListener("auth:unauthorized", listener);
  });

  it("ignores non-401 errors", async () => {
    localStorage.setItem("token", "valid-token");
    const listener = vi.fn();
    window.addEventListener("auth:unauthorized", listener);

    await handleResponseError(makeError(500, "/jobs")).catch(() => {});

    expect(localStorage.getItem("token")).toBe("valid-token");
    expect(listener).not.toHaveBeenCalled();
    window.removeEventListener("auth:unauthorized", listener);
  });
});
