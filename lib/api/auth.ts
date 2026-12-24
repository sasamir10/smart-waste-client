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

export type CurrentProfile = z.infer<typeof profileSchema>;

export async function getCurrentProfile(signal?: AbortSignal) {
  const result = await requestJson("v1/me/profile", profileResponseSchema, {
    authenticated: true,
    signal,
  });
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
