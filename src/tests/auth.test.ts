import { login, register } from "../api/auth";

function mockFetchResponse(body: unknown, ok = true): Response {
  return {
    ok,
    statusText: ok ? "OK" : "Bad Request",
    json: async () => body,
  } as Response;
}

describe("auth API", () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  test("register posts credentials and returns tokens", async () => {
    const fetchSpy = vi
      .spyOn(globalThis, "fetch")
      .mockResolvedValue(mockFetchResponse({ access: "a1", refresh: "r1" }));

    const tokens = await register({ username: "newuser", password: "pw12345678" });

    expect(tokens).toEqual({ access: "a1", refresh: "r1" });
    expect(fetchSpy).toHaveBeenCalledWith(
      expect.stringContaining("/auth/register/"),
      expect.objectContaining({ method: "POST" }),
    );
  });

  test("register surfaces a validation error", async () => {
    vi.spyOn(globalThis, "fetch").mockResolvedValue(
      mockFetchResponse(
        { username: ["A user with that username already exists."] },
        false,
      ),
    );

    await expect(
      register({ username: "taken", password: "pw12345678" }),
    ).rejects.toThrow("A user with that username already exists.");
  });

  test("login posts credentials and returns tokens", async () => {
    const fetchSpy = vi
      .spyOn(globalThis, "fetch")
      .mockResolvedValue(mockFetchResponse({ access: "a1", refresh: "r1" }));

    const tokens = await login({ username: "user", password: "pw12345678" });

    expect(tokens).toEqual({ access: "a1", refresh: "r1" });
    expect(fetchSpy).toHaveBeenCalledWith(
      expect.stringContaining("/auth/login/"),
      expect.objectContaining({ method: "POST" }),
    );
  });

  test("login surfaces an invalid-credentials error", async () => {
    vi.spyOn(globalThis, "fetch").mockResolvedValue(
      mockFetchResponse(
        { detail: "No active account found with the given credentials" },
        false,
      ),
    );

    await expect(
      login({ username: "user", password: "wrong" }),
    ).rejects.toThrow("No active account found with the given credentials");
  });
});
