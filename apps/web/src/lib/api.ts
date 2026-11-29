const configuredOrigin = process.env.NEXT_PUBLIC_API_URL ?? "";
const origin = configuredOrigin.trim().replace(/\/$/, "");

// Kosong berarti panggil /api/v1 pada origin yang sama (di-proxy oleh
// Next.js rewrites / Nginx), sehingga cookie tetap first-party.
export const API_BASE = `${origin}/api/v1`;

export class ApiClientError extends Error {
  readonly status: number;
  readonly details: string[];

  constructor(status: number, message: string, details: string[] = []) {
    super(message);
    this.name = "ApiClientError";
    this.status = status;
    this.details = details;
  }
}

export async function apiFetch<T>(
  path: string,
  init: RequestInit = {},
): Promise<T> {
  const isFormData = init.body instanceof FormData;

  const response = await fetch(`${API_BASE}${path}`, {
    ...init,
    credentials: "include",
    headers: {
      accept: "application/json",
      ...(isFormData ? {} : { "content-type": "application/json" }),
      ...(init.headers ?? {}),
    },
  });

  if (!response.ok) {
    let message = "Terjadi kesalahan. Coba lagi.";
    let details: string[] = [];
    try {
      const body = (await response.json()) as {
        message?: string | string[];
      };
      if (Array.isArray(body.message)) {
        details = body.message;
        message = body.message[0] ?? message;
      } else if (typeof body.message === "string") {
        message = body.message;
      }
    } catch {
      // Respons bukan JSON.
    }
    throw new ApiClientError(response.status, message, details);
  }

  if (response.status === 204) {
    return undefined as T;
  }

  return (await response.json()) as T;
}

export function errorMessage(error: unknown): string {
  if (error instanceof ApiClientError) return error.message;
  if (error instanceof Error) return error.message;
  return "Terjadi kesalahan. Coba lagi.";
}
