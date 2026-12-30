import type { CurrentProfile } from "@/lib/api/auth";

export function dashboardForRole(role: CurrentProfile["role"]) {
  if (role === "ADMIN") return "/admin/dashboard";
  if (role === "OPERATOR") return "/operator/dashboard";
  return "/dashboard";
}

export function needsCustomerProfileCompletion(
  profile: Pick<CurrentProfile, "role" | "phone">,
) {
  return profile.role === "CUSTOMER" && !profile.phone?.trim();
}

export function completeProfilePath(returnTo?: string) {
  const safe = safeReturnTo(returnTo ?? null);
  return safe
    ? `/complete-profile?returnTo=${encodeURIComponent(safe)}`
    : "/complete-profile";
}

export function safeReturnTo(value: string | null) {
  if (!value || !value.startsWith("/") || value.startsWith("//")) {
    return undefined;
  }
  if (value.includes("\\") || value.includes("\r") || value.includes("\n")) {
    return undefined;
  }
  return value;
}
