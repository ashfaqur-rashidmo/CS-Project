// The single place that knows where the backend lives.
// Configured in client/.env as NEXT_PUBLIC_API_URL.
export const API_URL =
  process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000";

// Error thrown when the backend answers with a non-2xx status.
// `message` is the friendly text from the API (e.g. "Invalid email or password.").
export class ApiError extends Error {
  readonly status: number;

  constructor(message: string, status: number) {
    super(message);
    this.name = "ApiError";
    this.status = status;
  }
}

type ErrorBody = { error?: string };

// Small fetch wrapper used by every auth call:
// - always sends the HttpOnly session cookie (credentials: "include")
// - always parses JSON
// - turns error responses into a thrown ApiError
export async function apiRequest<T>(
  path: string,
  options: RequestInit = {}
): Promise<T> {
  const response = await fetch(`${API_URL}${path}`, {
    ...options,
    credentials: "include",
    headers: {
      "Content-Type": "application/json",
      ...options.headers,
    },
  });

  const data = (await response.json().catch(() => ({}))) as ErrorBody;

  if (!response.ok) {
    throw new ApiError(data.error ?? "Something went wrong.", response.status);
  }

  return data as T;
}
