import { approveUser, fetchPendingUsers, getMe, login, register } from "../api/auth";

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

  test("register posts credentials and returns a pending-approval message", async () => {
    const fetchSpy = vi.spyOn(globalThis, "fetch").mockResolvedValue(
      mockFetchResponse({
        detail: "Registration submitted. An admin will review your account before you can log in.",
      }),
    );

    const result = await register({ username: "newuser", password: "pw12345678" });

    expect(result).toEqual({
      detail: "Registration submitted. An admin will review your account before you can log in.",
    });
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

  test("getMe returns the current user", async () => {
    const fetchSpy = vi.spyOn(globalThis, "fetch").mockResolvedValue(
      mockFetchResponse({
        id: 1,
        username: "alice",
        is_staff: true,
        is_active: true,
        date_joined: "2026-07-11T00:00:00Z",
      }),
    );

    const me = await getMe();

    expect(me.username).toBe("alice");
    expect(me.is_staff).toBe(true);
    expect(fetchSpy).toHaveBeenCalledWith(
      expect.stringContaining("/auth/me/"),
      expect.anything(),
    );
  });

  test("fetchPendingUsers returns the results array", async () => {
    vi.spyOn(globalThis, "fetch").mockResolvedValue(
      mockFetchResponse({
        count: 1,
        next: null,
        previous: null,
        results: [
          {
            id: 2,
            username: "pending1",
            is_staff: false,
            is_active: false,
            date_joined: "2026-07-11T00:00:00Z",
          },
        ],
      }),
    );

    const users = await fetchPendingUsers();

    expect(users).toHaveLength(1);
    expect(users[0].username).toBe("pending1");
  });

  test("approveUser posts to the approve endpoint", async () => {
    const fetchSpy = vi.spyOn(globalThis, "fetch").mockResolvedValue(
      mockFetchResponse({
        id: 2,
        username: "pending1",
        is_staff: false,
        is_active: true,
        date_joined: "2026-07-11T00:00:00Z",
      }),
    );

    const user = await approveUser(2);

    expect(user.is_active).toBe(true);
    expect(fetchSpy).toHaveBeenCalledWith(
      expect.stringContaining("/pending-users/2/approve/"),
      expect.objectContaining({ method: "POST" }),
    );
  });
});
