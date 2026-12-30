import { z } from "zod";
import { requestJson } from "@/lib/api/client";
import {
  collectionRequestSchema,
  recyclingSummaryRecordSchema,
} from "@/lib/api/customer";
import type { PickupSlot } from "@/lib/pickup-draft";

const request = collectionRequestSchema.extend({
  customerSnapshot: z
    .object({ name: z.string(), phone: z.string() })
    .optional(),
  proofImage: z.object({ publicId: z.string(), url: z.string() }).nullish(),
});
const detail = z.object({ data: request });
const recyclingCenterSchema = z.object({
  id: z.string(),
  name: z.string(),
  location: z.string().nullable().optional(),
  isActive: z.boolean(),
});
export type OperatorRecyclingCenter = z.infer<typeof recyclingCenterSchema>;
const page = z.object({
  data: z.array(request),
  meta: z.object({
    page: z.number(),
    limit: z.number(),
    total: z.number(),
    totalPages: z.number(),
  }),
});
export type OperatorRequest = z.infer<typeof request>;
export type OperatorFilters = {
  page?: number;
  limit?: number;
  q?: string;
  requestStatus?: string;
  scheduledDate?: string;
  slot?: string;
  areaId?: string;
  order?: "asc" | "desc";
};
export async function getOperatorRequests(
  filters: OperatorFilters,
  signal?: AbortSignal,
) {
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(filters)) {
    if (value !== undefined && value !== "") params.set(key, String(value));
  }
  return (
    await requestJson("v1/operator/requests?" + params, page, {
      authenticated: true,
      signal,
    })
  ).data;
}
export async function getOperatorRequest(id: string, signal?: AbortSignal) {
  return (
    await requestJson(
      "v1/operator/requests/" + encodeURIComponent(id),
      detail,
      { authenticated: true, signal },
    )
  ).data.data;
}
export async function getOperatorDashboard(signal?: AbortSignal) {
  const [recent, approved, scheduled, waiting, completed] = await Promise.all([
    getOperatorRequests({ limit: 5, order: "desc" }, signal),
    getOperatorRequests({ limit: 1, requestStatus: "APPROVED" }, signal),
    getOperatorRequests({ limit: 1, requestStatus: "SCHEDULED" }, signal),
    getOperatorRequests(
      { limit: 1, requestStatus: "AWAITING_PAYMENT" },
      signal,
    ),
    getOperatorRequests({ limit: 1, requestStatus: "COMPLETED" }, signal),
  ]);
  return {
    recent: recent.data,
    total: recent.meta.total,
    approved: approved.meta.total,
    scheduled: scheduled.meta.total,
    waiting: waiting.meta.total,
    completed: completed.meta.total,
  };
}
export async function confirmSchedule(
  id: string,
  version: number,
  date: string,
  slot: PickupSlot,
) {
  return (
    await requestJson(
      "v1/operator/requests/" + encodeURIComponent(id) + "/schedule",
      detail,
      {
        authenticated: true,
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ version, date, slot }),
      },
    )
  ).data.data;
}
export type CollectionInput = {
  categories: { categoryId: string; actualKg: string }[];
  collectionDate: string;
  collectionNotes?: string;
  proofImage?: { publicId: string; url: string };
};
export async function recordCollection(
  id: string,
  version: number,
  input: CollectionInput,
) {
  return (
    await requestJson(
      "v1/operator/requests/" + encodeURIComponent(id) + "/collection",
      detail,
      {
        authenticated: true,
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...input, version }),
      },
    )
  ).data.data;
}

export async function getOperatorRecyclingRequests(
  filters: { page?: number; q?: string; requestStatus?: string },
  signal?: AbortSignal,
) {
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(filters)) {
    if (value !== undefined && value !== "") params.set(key, String(value));
  }
  return (
    await requestJson("v1/operator/recycling?" + params, page, {
      authenticated: true,
      signal,
    })
  ).data;
}

export async function getOperatorRecyclingCenters(signal?: AbortSignal) {
  return (
    await requestJson(
      "v1/operator/recycling-centers?limit=100",
      z.object({
        data: z.array(recyclingCenterSchema),
        meta: page.shape.meta,
      }),
      { authenticated: true, signal },
    )
  ).data.data;
}

export async function createOperatorRecyclingRecord(
  requestId: string,
  input: {
    categoryId: string;
    recyclableKg: string;
    nonRecyclableKg: string;
    centerId: string | null;
    notes?: string;
  },
) {
  return (
    await requestJson(
      `v1/operator/requests/${encodeURIComponent(requestId)}/recycling`,
      z.object({ data: recyclingSummaryRecordSchema }),
      {
        authenticated: true,
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(input),
      },
    )
  ).data.data;
}

export async function updateOperatorRecyclingRecord(
  requestId: string,
  recordId: string,
  input: {
    categoryId: string;
    recyclableKg: string;
    nonRecyclableKg: string;
    centerId: string | null;
    notes?: string;
  },
) {
  return (
    await requestJson(
      `v1/operator/requests/${encodeURIComponent(requestId)}/recycling/${encodeURIComponent(recordId)}`,
      z.object({ data: recyclingSummaryRecordSchema }),
      {
        authenticated: true,
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(input),
      },
    )
  ).data.data;
}

export async function processOperatorRecyclingRecord(
  requestId: string,
  recordId: string,
) {
  return (
    await requestJson(
      `v1/operator/requests/${encodeURIComponent(requestId)}/recycling/${encodeURIComponent(recordId)}/process`,
      z.object({ data: recyclingSummaryRecordSchema }),
      { authenticated: true, method: "POST" },
    )
  ).data.data;
}

export async function completeOperatorRecycling(requestId: string) {
  return (
    await requestJson(
      `v1/operator/requests/${encodeURIComponent(requestId)}/recycling/complete`,
      detail,
      { authenticated: true, method: "POST" },
    )
  ).data.data;
}
