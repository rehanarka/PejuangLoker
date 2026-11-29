import { cache } from "react";
import { cookies } from "next/headers";
import type { MeResponse } from "@pejuang-loker/shared";

const configuredOrigin =
  process.env.API_URL ??
  process.env.NEXT_PUBLIC_API_URL ??
  "";
const origin = (
  configuredOrigin.trim() || "http://localhost:3001"
).replace(/\/$/, "");

export const API_BASE = `${origin}/api/v1`;

export class ApiRequestError extends Error {
  readonly status: number;
  readonly details: string[];

  constructor(status: number, message: string, details: string[] = []) {
    super(message);
    this.name = "ApiRequestError";
    this.status = status;
    this.details = details;
  }
}

export async function serverFetch<T>(
  path: string,
  init: RequestInit = {},
): Promise<T> {
  const cookieStore = await cookies();

  const response = await fetch(`${API_BASE}${path}`, {
    ...init,
    headers: {
      accept: "application/json",
      ...(init.headers ?? {}),
      cookie: cookieStore.toString(),
    },
    cache: "no-store",
  });

  if (!response.ok) {
    let message = "Permintaan ke server gagal.";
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
    throw new ApiRequestError(response.status, message, details);
  }

  if (response.status === 204) {
    return undefined as T;
  }

  return (await response.json()) as T;
}

export const getSession = cache(async (): Promise<MeResponse | null> => {
  try {
    return await serverFetch<MeResponse>("/me");
  } catch {
    return null;
  }
});

export function buildQuery(
  params: Record<string, string | number | undefined | null>,
): string {
  const search = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) {
    if (value === undefined || value === null || value === "") continue;
    search.set(key, String(value));
  }
  const query = search.toString();
  return query ? `?${query}` : "";
}
