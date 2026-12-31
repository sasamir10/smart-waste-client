import { z } from "zod";
import { requestJson } from "@/lib/api/client";

const requestStatuses = [
  "REQUESTED",
  "APPROVED",
  "REJECTED",
  "SCHEDULED",
  "COLLECTED",
  "AWAITING_PAYMENT",
  "PAID",
  "COMPLETED",
  "CANCELLED",
] as const;
const paymentStatuses = ["UNPAID", "PENDING", "PAID", "FAILED"] as const;
const slots = ["MORNING", "AFTERNOON", "EVENING"] as const;
const decimal = z.string().regex(/^\d+(?:\.\d+)?$/);
const category = z.object({
  categoryId: z.string(),
  categoryName: z.string(),
  unitPricePerKg: decimal,
  estimatedKg: decimal,
  actualKg: decimal.nullish(),
  description: z.string().nullish(),
});
export const recyclingSummaryRecordSchema = z.object({
  id: z.string(),
  categoryId: z.string(),
  actualKg: decimal,
  recyclableKg: decimal,
  nonRecyclableKg: decimal,
  status: z.enum(["PENDING", "PROCESSED"]),
  centerId: z
    .union([
      z.string(),
      z.object({ id: z.string(), name: z.string(), isActive: z.boolean() }),
    ])
    .nullable()
    .optional(),
  notes: z.string().nullable().optional(),
  processedAt: z.string().nullable().optional(),
});
export type RecyclingSummaryRecord = z.infer<
  typeof recyclingSummaryRecordSchema
>;
export const collectionRequestSchema = z.object({
  id: z.string(),
  version: z.number().int().nonnegative(),
  requestNumber: z.string(),
  createdAt: z.string(),
  requestStatus: z.enum(requestStatuses),
  paymentStatus: z.enum(paymentStatuses),
  currency: z.literal("BDT"),
  estimatedFee: decimal,
  finalFee: decimal.nullish(),
  areaId: z.string(),
  categories: z.array(category),
  recyclingRecords: z.array(recyclingSummaryRecordSchema).optional(),
  pickup: z.object({
    address: z.string(),
    cityOrArea: z.string(),
    preferredDate: z.string(),
    preferredSlot: z.enum(slots),
    instructions: z.string().nullish(),
  }),
  schedule: z.object({ date: z.string(), slot: z.enum(slots) }).nullish(),
  operatorId: z.string().nullish(),
  collectionNotes: z.string().nullish(),
  collectionDate: z.string().nullish(),
  rejectionReason: z.string().nullish(),
  statusHistory: z.array(
    z.object({ status: z.enum(requestStatuses), at: z.string() }),
  ),
});
const pageSchema = z.object({
  data: z.array(collectionRequestSchema),
  meta: z.object({
    page: z.number().int(),
    limit: z.number().int(),
    total: z.number().int(),
    totalPages: z.number().int(),
  }),
});
const areaSchema = z.object({
  id: z.string(),
  name: z.string(),
  cityOrDistrict: z.string(),
  isActive: z.boolean(),
});
const areaPage = z.object({
  data: z.array(areaSchema),
  meta: pageSchema.shape.meta,
});
const detailSchema = z.object({ data: collectionRequestSchema });
export type CollectionRequest = z.infer<typeof collectionRequestSchema>;
export type RequestPage = z.infer<typeof pageSchema>;
export type Area = z.infer<typeof areaSchema>;
export type RequestStatus = CollectionRequest["requestStatus"];
export type PickupImageReference = {
  publicId: string;
  url: string;
  width?: number | null;
  height?: number | null;
};

export type PickupInput = {
  categories: {
    categoryId: string;
    estimatedKg: string;
    description?: string;
    image?: PickupImageReference;
  }[];
  areaId: string;
  pickup: {
    address: string;
    cityOrArea: string;
    preferredDate: string;
    preferredSlot: (typeof slots)[number];
    instructions?: string;
  };
};

export async function getRequests(
  options: {
    page?: number;
    limit?: number;
    q?: string;
    status?: RequestStatus;
    order?: "asc" | "desc";
  } = {},
  signal?: AbortSignal,
) {
  const params = new URLSearchParams({
    page: String(options.page ?? 1),
    limit: String(options.limit ?? 20),
    order: options.order ?? "desc",
  });
  if (options.q) params.set("q", options.q);
  if (options.status) params.set("requestStatus", options.status);
  return (
    await requestJson("v1/me/requests?" + params, pageSchema, {
      authenticated: true,
      signal,
    })
  ).data;
}
export async function getRequest(id: string, signal?: AbortSignal) {
  return (
    await requestJson("v1/requests/" + encodeURIComponent(id), detailSchema, {
      authenticated: true,
      signal,
    })
  ).data.data;
}
export async function createRequest(input: PickupInput) {
  return (
    await requestJson("v1/requests", detailSchema, {
      method: "POST",
      authenticated: true,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(input),
    })
  ).data.data;
}
export async function cancelRequest(id: string, version: number) {
  return (
    await requestJson(
      "v1/requests/" + encodeURIComponent(id) + "/cancel",
      detailSchema,
      {
        method: "POST",
        authenticated: true,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ version }),
      },
    )
  ).data.data;
}
export async function getAreas(signal?: AbortSignal): Promise<Area[]> {
  const result: Area[] = [];
  let page = 1;
  let totalPages = 1;
  do {
    const params = new URLSearchParams({
      page: String(page),
      limit: "100",
      sort: "name",
    });
    const response = (
      await requestJson("v1/areas?" + params, areaPage, {
        authenticated: true,
        signal,
      })
    ).data;
    result.push(...response.data);
    totalPages = response.meta.totalPages;
    page++;
  } while (page <= totalPages);
  return result;
}
export async function getAllRequests(
  signal?: AbortSignal,
): Promise<CollectionRequest[]> {
  const result: CollectionRequest[] = [];
  let page = 1;
  let totalPages = 1;
  do {
    const response = await getRequests({ page, limit: 100 }, signal);
    result.push(...response.data);
    totalPages = response.meta.totalPages;
    page++;
  } while (page <= totalPages);
  return result;
}
