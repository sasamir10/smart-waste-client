import { z } from "zod";
import { getApiBaseUrl } from "@/lib/env";

type ApiErrorKind = "configuration" | "network" | "http" | "invalid-response";

export class ApiError extends Error {
  constructor(
    public readonly kind: ApiErrorKind,
    message: string,
    public readonly status?: number,
  ) {
    super(message);
    this.name = "ApiError";
  }
}

const errorResponseSchema = z.object({
  error: z.object({ code: z.string(), message: z.string() }),
});

type RequestOptions = RequestInit & { acceptedStatuses?: readonly number[] };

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

  const { acceptedStatuses = [], ...init } = options;
  let response: Response;
  try {
    response = await fetch(`${baseUrl}/${path.replace(/^\/+/, "")}`, {
      cache: "no-store",
      ...init,
    });
  } catch {
    throw new ApiError(
      "network",
      "The backend could not be reached. Check that it is running and try again.",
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
