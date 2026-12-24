import { z } from "zod";
import { authClient } from "@/lib/auth-client";
import { getApiBaseUrl } from "@/lib/env";

type ApiErrorKind = "configuration" | "network" | "http" | "invalid-response";

export class ApiError extends Error {
  constructor(
    public readonly kind: ApiErrorKind,
    message: string,
    public readonly status?: number,
    public readonly code?: string,
  ) {
    super(message);
    this.name = "ApiError";
  }
}

const errorResponseSchema = z.object({
  error: z.object({ code: z.string(), message: z.string() }),
});

type RequestOptions = RequestInit & {
  acceptedStatuses?: readonly number[];
  authenticated?: boolean;
};

export async function requestJson<T>(
  path: string,
  schema: z.ZodType<T>,
  options: RequestOptions = {},
): Promise<{ data: T; status: number }> {
  const baseUrl = getApiBaseUrl();
  if (!baseUrl) {
    throw new ApiError(
      "configuration",
      "The API base URL is not configured correctly.",
    );
  }

  const { acceptedStatuses = [], authenticated = false, ...init } = options;
  const headers = new Headers(init.headers);
  if (authenticated) {
    const tokenResult = await authClient.token();
    if (tokenResult.error || !tokenResult.data?.token) {
      throw new ApiError(
        "http",
        "Sign in to continue.",
        401,
        "AUTHENTICATION_REQUIRED",
      );
    }
    headers.set("Authorization", `Bearer ${tokenResult.data.token}`);
  }

  let response: Response;
  try {
    response = await fetch(`${baseUrl}/${path.replace(/^\/+/, "")}`, {
      cache: "no-store",
      ...init,
      headers,
    });
  } catch {
    throw new ApiError(
      "network",
      "The backend could not be reached. Check that it is running and try again.",
    );
  }

  if (response.status === 204 && response.ok) {
    const empty = schema.safeParse(undefined);
    if (empty.success) return { data: empty.data, status: response.status };
    throw new ApiError(
      "invalid-response",
      "The API returned an empty response.",
      response.status,
    );
  }

  let body: unknown;
  try {
    body = await response.json();
  } catch {
    if (!response.ok && !acceptedStatuses.includes(response.status)) {
      throw new ApiError(
        "http",
        "The API returned an unsuccessful response.",
        response.status,
      );
    }
    throw new ApiError(
      "invalid-response",
      "The API returned an unreadable response.",
      response.status,
    );
  }

  if (!response.ok && !acceptedStatuses.includes(response.status)) {
    const error = errorResponseSchema.safeParse(body);
    throw new ApiError(
      "http",
      error.success
        ? error.data.error.message
        : "The API returned an unsuccessful response.",
      response.status,
      error.success ? error.data.error.code : undefined,
    );
  }

  const parsed = schema.safeParse(body);
  if (!parsed.success) {
    throw new ApiError(
      "invalid-response",
      "The API returned an unexpected response.",
      response.status,
    );
  }
  return { data: parsed.data, status: response.status };
}
