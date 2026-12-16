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

function buildHeaders(options: RequestInit): Headers {
  const headers = new Headers(options.headers);

  // Let the browser set multipart boundaries for FormData.
  const isFormData =
    typeof FormData !== "undefined" && options.body instanceof FormData;

  if (!isFormData && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }

  return headers;
}

async function parseError(response: Response): Promise<never> {
  const data = (await response.json().catch(() => ({}))) as ErrorBody;
  throw new ApiError(data.error ?? "Something went wrong.", response.status);
}

// Small fetch wrapper used by API calls:
// - always sends the HttpOnly session cookie (credentials: "include")
// - parses JSON responses
// - turns error responses into a thrown ApiError
export async function apiRequest<T>(
  path: string,
  options: RequestInit = {}
): Promise<T> {
  const response = await fetch(`${API_URL}${path}`, {
    ...options,
    credentials: "include",
    headers: buildHeaders(options),
  });

  if (!response.ok) {
    await parseError(response);
  }

  const data = (await response.json().catch(() => ({}))) as T;
  return data;
}

// For binary responses (e.g. encrypted file download).
export async function apiRequestBlob(
  path: string,
  options: RequestInit = {}
): Promise<Blob> {
  const response = await fetch(`${API_URL}${path}`, {
    ...options,
    credentials: "include",
    headers: new Headers(options.headers),
  });

  if (!response.ok) {
    await parseError(response);
  }

  return response.blob();
}
