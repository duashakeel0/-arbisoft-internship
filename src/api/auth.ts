import { API_BASE_URL, parseJsonOrThrow } from "./client";
import type { AuthTokens } from "../lib/tokenStorage";

export interface Credentials {
  username: string;
  password: string;
}

/** Registers a new user and returns their JWT tokens. */
export async function register(credentials: Credentials): Promise<AuthTokens> {
  const response = await fetch(`${API_BASE_URL}/auth/register/`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(credentials),
  });
  return parseJsonOrThrow<AuthTokens>(response);
}

/** Logs in with a username/password and returns JWT tokens. */
export async function login(credentials: Credentials): Promise<AuthTokens> {
  const response = await fetch(`${API_BASE_URL}/auth/login/`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(credentials),
  });
  return parseJsonOrThrow<AuthTokens>(response);
}
