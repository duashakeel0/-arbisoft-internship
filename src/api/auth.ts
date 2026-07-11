import { API_BASE_URL, apiFetch, parseJsonOrThrow } from "./client";
import type { PaginatedResponse } from "./client";
import type { AuthTokens } from "../lib/tokenStorage";

export interface Credentials {
  username: string;
  password: string;
}

export interface RegisterResponse {
  detail: string;
}

export interface UserAccount {
  id: number;
  username: string;
  is_staff: boolean;
  is_active: boolean;
  date_joined: string;
}

/**
 * Submits a registration request. The account is created inactive -
 * an admin has to approve it before it can log in, so this returns a
 * status message instead of tokens.
 */
export async function register(
  credentials: Credentials,
): Promise<RegisterResponse> {
  const response = await fetch(`${API_BASE_URL}/auth/register/`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(credentials),
  });
  return parseJsonOrThrow<RegisterResponse>(response);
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

/** Fetches the currently logged-in user, including their admin status. */
export async function getMe(): Promise<UserAccount> {
  const response = await apiFetch(`${API_BASE_URL}/auth/me/`);
  return parseJsonOrThrow<UserAccount>(response);
}

/** Admin-only: lists accounts still waiting on approval. */
export async function fetchPendingUsers(): Promise<UserAccount[]> {
  const response = await apiFetch(`${API_BASE_URL}/auth/pending-users/`);
  const data =
    await parseJsonOrThrow<PaginatedResponse<UserAccount>>(response);
  return data.results;
}

/** Admin-only: grants portal access to one pending user. */
export async function approveUser(id: number): Promise<UserAccount> {
  const response = await apiFetch(
    `${API_BASE_URL}/auth/pending-users/${id}/approve/`,
    { method: "POST" },
  );
  return parseJsonOrThrow<UserAccount>(response);
}
