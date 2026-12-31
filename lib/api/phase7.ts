import { z } from "zod";
import { requestJson } from "@/lib/api/client";
import {
  prepareAssistantHistory,
  type AssistantTurn,
} from "@/lib/assistant-history";

export type { AssistantTurn };

const meta = z.object({ page: z.number(), limit: z.number(), total: z.number(), totalPages: z.number() });
export const notificationSchema = z.object({
  id: z.string(),
  type: z.string(),
  message: z.string(),
  requestId: z.string().nullable().optional(),
  readAt: z.string().nullable().optional(),
  createdAt: z.string().optional(),
});
export const paymentSchema = z.object({
  id: z.string(),
  transactionId: z.string(),
  amount: z.string(),
  currency: z.string(),
  status: z.enum(["PENDING", "PAID", "FAILED", "CANCELLED"]),
  method: z.string().nullable().optional(),
  createdAt: z.string().optional(),
  verifiedAt: z.string().nullable().optional(),
  requestId: z
    .union([
      z.string(),
      z.object({
        id: z.string(),
        requestNumber: z.string(),
        createdAt: z.string().optional(),
      }),
    ])
    .nullable()
    .optional(),
});
export type CustomerPayment = z.infer<typeof paymentSchema>;

export async function getNotifications() {
  return (await requestJson("v1/me/notifications?limit=20", z.object({ data: z.array(notificationSchema), unreadCount: z.number(), meta }), { authenticated: true })).data;
}
export async function markNotificationRead(id: string) {
  await requestJson(`v1/me/notifications/${encodeURIComponent(id)}/read`, z.object({ data: notificationSchema }), { authenticated: true, method: "POST" });
}
export async function markAllNotificationsRead() {
  await requestJson("v1/me/notifications/read-all", z.object({ data: z.object({ modifiedCount: z.number() }) }), { authenticated: true, method: "POST" });
}
export async function getPayments() {
  return (await requestJson("v1/me/payments", z.object({ data: z.array(paymentSchema), meta }), { authenticated: true })).data;
}
export async function initiatePayment(requestId: string) {
  return (await requestJson(`v1/me/payments/request/${encodeURIComponent(requestId)}/initiate`, z.object({ data: z.object({ transactionId: z.string(), redirectUrl: z.string().url(), amount: z.string(), currency: z.string(), expiresAt: z.string().nullable().optional() }) }), { authenticated: true, method: "POST" })).data.data;
}
export async function askAssistant(
  message: string,
  history: AssistantTurn[] = [],
) {
  const boundedHistory = prepareAssistantHistory(history);
  return (
    await requestJson(
      "v1/assistant/waste",
      z.object({
        data: z.object({ message: z.string(), model: z.string().optional() }),
      }),
      {
        authenticated: true,
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message,
          ...(boundedHistory.length > 0 ? { history: boundedHistory } : {}),
        }),
      },
    )
  ).data.data;
}

export const recyclingRecordSchema = z.object({
  id: z.string(),
  status: z.enum(["PENDING", "PROCESSED"]),
  actualKg: z.string(),
  recyclableKg: z.string(),
  nonRecyclableKg: z.string(),
  centerId: z.union([z.string(), z.object({ id: z.string(), name: z.string(), isActive: z.boolean() })]).nullable().optional(),
  notes: z.string().nullable().optional(),
  categoryId: z.string().optional(),
  requestId: z.union([z.string(), z.object({ id: z.string(), requestNumber: z.string() })]),
  processedAt: z.string().nullable().optional(),
});
export async function getRecyclingRecords(values: Record<string, string | number | undefined>) {
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(values)) if (value !== undefined && value !== "") params.set(key, String(value));
  return (await requestJson(`v1/admin/recycling?${params}`, z.object({ data: z.array(recyclingRecordSchema), meta }), { authenticated: true })).data;
}
export async function getRecyclingDetail(id: string) {
  return (await requestJson(`v1/admin/recycling/${encodeURIComponent(id)}`, z.object({ data: recyclingRecordSchema }), { authenticated: true })).data.data;
}
export async function updateRecycling(id: string, input: { categoryId: string; recyclableKg: string; nonRecyclableKg: string; centerId: string | null; notes?: string }) {
  return (await requestJson(`v1/admin/recycling/${encodeURIComponent(id)}`, z.object({ data: recyclingRecordSchema }), { authenticated: true, method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify(input) })).data.data;
}
export async function processRecycling(id: string) {
  return (await requestJson(`v1/admin/recycling/${encodeURIComponent(id)}/process`, z.object({ data: recyclingRecordSchema }), { authenticated: true, method: "POST" })).data.data;
}
export async function completeRecycling(requestId: string) {
  return (await requestJson(`v1/admin/requests/${encodeURIComponent(requestId)}/recycling/complete`, z.object({ data: z.unknown() }), { authenticated: true, method: "POST" })).data.data;
}

export async function uploadImage(input: { purpose: "CATEGORY_IMAGE" | "PROFILE_IMAGE" | "REQUEST_IMAGE" | "COLLECTION_PROOF" | "RECYCLING_EVIDENCE"; recordId?: string; fileName: string; mimeType: "image/jpeg" | "image/png" | "image/webp"; base64: string }) {
  return (await requestJson("v1/uploads", z.object({ data: z.object({ publicId: z.string(), url: z.string().url(), width: z.number().nullable().optional(), height: z.number().nullable().optional() }) }), { authenticated: true, method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(input) })).data.data;
}
