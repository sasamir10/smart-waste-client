import { z } from "zod";
import { requestJson } from "@/lib/api/client";

const profileSchema = z.object({
  id: z.string(),
  name: z.string().nullable(),
  email: z.string().email().nullable(),
  phone: z.string().nullable(),
  role: z.enum(["ADMIN", "OPERATOR", "CUSTOMER"]),
  isActive: z.boolean(),
});

const profileResponseSchema = z.object({ data: profileSchema });
const accountSecuritySchema = z.object({
  hasPassword: z.boolean(),
  hasGoogle: z.boolean(),
});
const accountSecurityResponseSchema = z.object({
  data: accountSecuritySchema,
});

export type CurrentProfile = z.infer<typeof profileSchema>;
export type AccountSecurity = z.infer<typeof accountSecuritySchema>;

export async function getCurrentProfile(signal?: AbortSignal) {
  const result = await requestJson("v1/me/profile", profileResponseSchema, {
    authenticated: true,
    signal,
  });
  return result.data.data;
}

export async function getAccountSecurity(signal?: AbortSignal) {
  const result = await requestJson(
    "v1/me/profile/security",
    accountSecurityResponseSchema,
    {
      authenticated: true,
      credentials: "include",
      signal,
    },
  );
  return result.data.data;
}

export async function setAccountPassword(newPassword: string) {
  const result = await requestJson(
    "v1/me/profile/set-password",
    accountSecurityResponseSchema.extend({
      data: z.object({ hasPassword: z.boolean() }),
    }),
    {
      method: "POST",
      authenticated: true,
      credentials: "include",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ newPassword }),
    },
  );
  return result.data.data;
}

export async function changeAccountPassword(
  currentPassword: string,
  newPassword: string,
) {
  const result = await requestJson(
    "v1/me/profile/change-password",
    accountSecurityResponseSchema.extend({
      data: z.object({ hasPassword: z.boolean() }),
    }),
    {
      method: "POST",
      authenticated: true,
      credentials: "include",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ currentPassword, newPassword }),
    },
  );
  return result.data.data;
}

export async function createCustomerProfile(phone: string) {
  const result = await requestJson("v1/me/profile", profileResponseSchema, {
    method: "POST",
    authenticated: true,
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ phone }),
  });
  return result.data.data;
}

export async function updateCustomerPhone(phone: string) {
  const result = await requestJson("v1/me/profile", profileResponseSchema, {
    method: "PATCH",
    authenticated: true,
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ phone }),
  });
  return result.data.data;
}
