export type ApiErrorKind =
  | "configuration"
  | "network"
  | "http"
  | "invalid-response";

export class ApiError extends Error {
  readonly kind: ApiErrorKind;
  readonly status?: number;
  readonly code?: string;

  constructor(
    kind: ApiErrorKind,
    message: string,
    status?: number,
    code?: string,
  ) {
    super(message);
    this.name = "ApiError";
    this.kind = kind;
    this.status = status;
    this.code = code;
  }
}

export type TokenFetchResult = {
  data?: { token?: string | null } | null;
  error?: { status?: number; message?: string; code?: string } | null;
};

let inFlightTokenRequest: Promise<string> | null = null;

export function classifyTokenFailure(
  error: TokenFetchResult["error"],
): ApiError {
  const status = error?.status;
  if (status === 401 || status === 403) {
    return new ApiError(
      "http",
      "Sign in to continue.",
      401,
      "AUTHENTICATION_REQUIRED",
    );
  }
  if (status === 429) {
    return new ApiError(
      "http",
      "Authentication service is busy. Please try again shortly.",
      429,
      "RATE_LIMITED",
    );
  }
  if (typeof status === "number" && status >= 500) {
    return new ApiError(
      "http",
      "Authentication service is temporarily unavailable. Please try again.",
      status,
      "AUTH_UNAVAILABLE",
    );
  }
  return new ApiError(
    "network",
    "Could not reach the authentication service. Please try again.",
  );
}

export async function fetchBearerToken(
  tokenFetcher: () => Promise<TokenFetchResult>,
): Promise<string> {
  if (inFlightTokenRequest) {
    return inFlightTokenRequest;
  }

  inFlightTokenRequest = (async () => {
    let tokenResult: TokenFetchResult;
    try {
      tokenResult = await tokenFetcher();
    } catch {
      throw new ApiError(
        "network",
        "Could not reach the authentication service. Please try again.",
      );
    }

    if (tokenResult.error) {
      throw classifyTokenFailure(tokenResult.error);
    }
    if (!tokenResult.data?.token) {
      throw new ApiError(
        "http",
        "Sign in to continue.",
        401,
        "AUTHENTICATION_REQUIRED",
      );
    }
    return tokenResult.data.token;
  })();

  try {
    return await inFlightTokenRequest;
  } finally {
    inFlightTokenRequest = null;
  }
}
