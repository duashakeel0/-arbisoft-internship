import { apiFetch } from "../api/client";
import { getAccessToken, getRefreshToken, setTokens } from "../lib/tokenStorage";

function jsonResponse(body: unknown, status: number): Response {
  return new Response(JSON.stringify(body), { status });
}

describe("apiFetch", () => {
  beforeEach(() => {
    localStorage.clear();
    vi.restoreAllMocks();
  });

  test("attaches the access token to the request", async () => {
    setTokens({ access: "access-1", refresh: "refresh-1" });
    const fetchSpy = vi
      .spyOn(globalThis, "fetch")
      .mockResolvedValue(jsonResponse({ ok: true }, 200));

    await apiFetch("http://localhost:8000/api/students/");

    expect(fetchSpy).toHaveBeenCalledWith(
      "http://localhost:8000/api/students/",
      expect.objectContaining({
        headers: expect.objectContaining({ Authorization: "Bearer access-1" }),
      }),
    );
  });

  test("refreshes an expired access token once and retries the request", async () => {
    setTokens({ access: "expired-access", refresh: "refresh-1" });
    let recordsCallCount = 0;

    vi.spyOn(globalThis, "fetch").mockImplementation(async (input, init) => {
      const url = String(input);

      if (url.includes("/auth/refresh/")) {
        return jsonResponse({ access: "new-access" }, 200);
      }

      recordsCallCount += 1;
      if (recordsCallCount === 1) {
        return jsonResponse({ detail: "token expired" }, 401);
      }

      const headers = init?.headers as Record<string, string>;
      expect(headers.Authorization).toBe("Bearer new-access");
      return jsonResponse({ ok: true }, 200);
    });

    const response = await apiFetch("http://localhost:8000/api/records/");

    expect(response.status).toBe(200);
    expect(recordsCallCount).toBe(2);
    expect(getAccessToken()).toBe("new-access");
  });

  test("clears tokens when the refresh token is also invalid", async () => {
    setTokens({ access: "expired-access", refresh: "bad-refresh" });

    // jsdom's window.location.assign isn't directly spy-able (non-
    // configurable), so swap the whole location object for one with a
    // mockable assign, then restore it.
    const originalLocation = window.location;
    const assignSpy = vi.fn();
    Object.defineProperty(window, "location", {
      configurable: true,
      value: { ...originalLocation, assign: assignSpy },
    });

    vi.spyOn(globalThis, "fetch").mockImplementation(async (input) => {
      const url = String(input);
      if (url.includes("/auth/refresh/")) {
        return jsonResponse({ detail: "invalid refresh token" }, 401);
      }
      return jsonResponse({ detail: "unauthorized" }, 401);
    });

    try {
      await apiFetch("http://localhost:8000/api/records/");

      expect(getAccessToken()).toBeNull();
      expect(getRefreshToken()).toBeNull();
      expect(assignSpy).toHaveBeenCalledWith("/login");
    } finally {
      Object.defineProperty(window, "location", {
        configurable: true,
        value: originalLocation,
      });
    }
  });
});
