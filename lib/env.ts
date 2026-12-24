import { z } from "zod";

const apiBaseUrlSchema = z.url({ protocol: /^https?$/ }).refine((value) => {
  try {
    const url = new URL(value);
    return !url.search && !url.hash;
  } catch {
    return false;
  }
});

export function getApiBaseUrl(): string | undefined {
  const result = apiBaseUrlSchema.safeParse(
    process.env.NEXT_PUBLIC_API_BASE_URL,
  );
  return result.success ? result.data.replace(/\/+$/, "") : undefined;
}

export function getAuthBaseUrl(): string | undefined {
  const apiBaseUrl = getApiBaseUrl();
  return apiBaseUrl ? new URL(apiBaseUrl).origin : undefined;
}

export function isGoogleLoginEnabled() {
  return process.env.NEXT_PUBLIC_GOOGLE_LOGIN_ENABLED === "true";
}
