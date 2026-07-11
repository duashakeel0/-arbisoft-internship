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
