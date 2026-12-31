import type { CurrentProfile } from "@/lib/api/auth";
import type { WorkspaceRole } from "@/lib/navigation/workspaces";

const expectedRole: Record<WorkspaceRole, CurrentProfile["role"]> = {
  admin: "ADMIN",
  operator: "OPERATOR",
  customer: "CUSTOMER",
};

function roleDashboard(role: CurrentProfile["role"]) {
  if (role === "ADMIN") return "/admin/dashboard";
  if (role === "OPERATOR") return "/operator/dashboard";
  return "/dashboard";
}

function safeInternalPath(value: string | null) {
  if (!value || !value.startsWith("/") || value.startsWith("//")) {
    return undefined;
  }
  if (value.includes("\\") || value.includes("\r") || value.includes("\n")) {
    return undefined;
  }
  return value;
}

type ErrorLike = {
  kind?: unknown;
  status?: unknown;
  code?: unknown;
  message?: unknown;
};

export function isTransientAuthError(error: unknown): boolean {
  if (typeof error !== "object" || error === null) return true;
  const { kind, status } = error as ErrorLike;
  if (kind === "network" || kind === "invalid-response") {
    return true;
  }
  if (typeof status !== "number" || status === 0) return true;
  return status >= 500 || status === 429;
}

export function isDefinitiveUnauthenticatedError(error: unknown): boolean {
  if (typeof error !== "object" || error === null) return false;
  const { status, code } = error as ErrorLike;
  return status === 401 || code === "ACCOUNT_INACTIVE";
}

export type GuardDecision =
  | { type: "ready" }
  | { type: "recheck" }
  | { type: "redirect"; to: string }
  | { type: "error"; message: string };

export function decideSessionState(options: {
  session: { user: { id: string } } | null | undefined;
  sessionError: unknown;
  pathname: string;
  hasRechecked?: boolean;
}): GuardDecision | null {
  if (options.session) return null;
  if (options.sessionError && isTransientAuthError(options.sessionError)) {
    return {
      type: "error",
      message:
        "Authentication service is temporarily unavailable. Please retry.",
    };
  }
  if (options.hasRechecked === false) {
    return { type: "recheck" };
  }
  return {
    type: "redirect",
    to: `/login?returnTo=${encodeURIComponent(options.pathname)}`,
  };
}

export function decideProfileSuccess(
  profile: CurrentProfile,
  role: WorkspaceRole,
  pathname: string,
): GuardDecision {
  if (profile.role !== expectedRole[role]) {
    return { type: "redirect", to: roleDashboard(profile.role) };
  }
  if (profile.role === "CUSTOMER" && !profile.phone?.trim()) {
    const safe = safeInternalPath(pathname);
    return {
      type: "redirect",
      to: safe
        ? `/complete-profile?returnTo=${encodeURIComponent(safe)}`
        : "/complete-profile",
    };
  }
  return { type: "ready" };
}

export function decideProfileError(
  error: unknown,
  pathname: string,
): GuardDecision {
  if (
    typeof error === "object" &&
    error !== null &&
    (error as ErrorLike).code === "PROFILE_SETUP_REQUIRED"
  ) {
    return {
      type: "redirect",
      to: `/complete-profile?returnTo=${encodeURIComponent(pathname)}`,
    };
  }
  if (isDefinitiveUnauthenticatedError(error)) {
    return {
      type: "redirect",
      to: `/login?returnTo=${encodeURIComponent(pathname)}`,
    };
  }
  return {
    type: "error",
    message:
      error instanceof Error
        ? error.message
        : "We could not verify access to this workspace.",
  };
}
