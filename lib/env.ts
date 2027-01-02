export function getApiBaseUrl(): string {
  return "/api";
}

export function getAuthBaseUrl(): string {
  if (typeof window !== "undefined") {
    return window.location.origin;
  }
  return process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000";
}

export function isGoogleLoginEnabled() {
  return process.env.NEXT_PUBLIC_GOOGLE_LOGIN_ENABLED === "true";
}
