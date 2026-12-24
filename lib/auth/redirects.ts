import type { CurrentProfile } from "@/lib/api/auth";

export function dashboardForRole(role: CurrentProfile["role"]) {
  if (role === "ADMIN") return "/admin/dashboard";
  if (role === "OPERATOR") return "/operator/dashboard";
  return "/dashboard";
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
