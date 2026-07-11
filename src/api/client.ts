import {
  clearTokens,
  getAccessToken,
  getRefreshToken,
  setAccessToken,
} from "../lib/tokenStorage";

export const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL ?? "http://localhost:8000/api";

// DRF's PageNumberPagination wraps list responses in this envelope
// instead of returning a bare array.
export interface PaginatedResponse<T> {
  count: number;
  next: string | null;
  previous: string | null;
  results: T[];
}

// DRF returns validation errors as { field: ["message"], ... } or
// { non_field_errors: ["message"] }. Flatten that into one readable
// string instead of surfacing a generic "Request failed" to the user.
async function parseErrorMessage(response: Response): Promise<string> {
  const body: unknown = await response.json().catch(() => null);

  if (body && typeof body === "object") {
    const messages = Object.values(body as Record<string, unknown>)
      .flat()
      .filter((value): value is string => typeof value === "string");

    if (messages.length > 0) return messages.join(" ");
  }

  return response.statusText || "Request failed";
}

export async function parseJsonOrThrow<T>(response: Response): Promise<T> {
  if (!response.ok) {
    throw new Error(await parseErrorMessage(response));
  }

  return response.json() as Promise<T>;
}

export async function ensureOkOrThrow(response: Response): Promise<void> {
  if (!response.ok) {
    throw new Error(await parseErrorMessage(response));
  }
}

function withAuthHeader(init: RequestInit, token: string | null): RequestInit {
  if (!token) return init;
  return { ...init, headers: { ...init.headers, Authorization: `Bearer ${token}` } };
}

async function refreshAccessToken(): Promise<string | null> {
  const refreshToken = getRefreshToken();
  if (!refreshToken) return null;

  const response = await fetch(`${API_BASE_URL}/auth/refresh/`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ refresh: refreshToken }),
  });
  if (!response.ok) return null;

  const data = (await response.json()) as { access: string };
  setAccessToken(data.access);
  return data.access;
}

// Attaches the access token to every request. On a 401 (expired access
// token), tries exactly one silent refresh and retries the request once
// with the new token before giving up - so a 30-minute-old token doesn't
// kick the user out mid-session for no reason. If the refresh token is
// also invalid/expired, clears storage and sends the user to /login.
export async function apiFetch(
  input: string,
  init: RequestInit = {},
): Promise<Response> {
  const response = await fetch(input, withAuthHeader(init, getAccessToken()));
  if (response.status !== 401) return response;

  const newToken = await refreshAccessToken();
  if (!newToken) {
    clearTokens();
    window.location.assign("/login");
    return response;
  }

  const retryResponse = await fetch(input, withAuthHeader(init, newToken));
  if (retryResponse.status === 401) {
    clearTokens();
    window.location.assign("/login");
  }
  return retryResponse;
}
