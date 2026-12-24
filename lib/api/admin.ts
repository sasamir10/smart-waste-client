import { z } from "zod";
import { requestJson } from "@/lib/api/client";
import { collectionRequestSchema } from "@/lib/api/customer";

const meta = z.object({
  page: z.number().int(),
  limit: z.number().int(),
  total: z.number().int(),
  totalPages: z.number().int(),
});
const image = z.object({
  publicId: z.string(),
  url: z.string().url(),
  width: z.number().nullable().optional(),
  height: z.number().nullable().optional(),
});
const base = { id: z.string(), name: z.string(), isActive: z.boolean() };
const category = z.object({
  ...base,
  description: z.string(),
  acceptedExamples: z.array(z.string()),
  image,
  pricePerKg: z.string(),
});
const area = z.object({
  ...base,
  cityOrDistrict: z.string(),
  description: z.string(),
});
const center = z.object({
  ...base,
  location: z.string().nullable().optional(),
});
export const adminRequestSchema = collectionRequestSchema.extend({
  customerSnapshot: z.object({ name: z.string(), phone: z.string() }),
});
const operator = z.object({
  id: z.string(),
  identityId: z.string().optional(),
  name: z.string().nullable().optional(),
  email: z.string().nullable().optional(),
  phone: z.string().nullable(),
  isActive: z.boolean(),
});
const status = collectionRequestSchema.shape.requestStatus;
const payment = collectionRequestSchema.shape.paymentStatus;
const overview = z.object({
  totalRequests: z.number(),
  activeOperators: z.number(),
  categories: z.number(),
  areas: z.number(),
  centers: z.number(),
  requestStatuses: z.record(z.string(), z.number()),
  recent: z.array(
    z.object({
      id: z.string(),
      requestNumber: z.string(),
      requestStatus: status,
      paymentStatus: payment,
      createdAt: z.string(),
      customerSnapshot: z.object({ name: z.string() }),
    }),
  ),
});
export type AdminRequest = z.infer<typeof adminRequestSchema>;
export type Operator = z.infer<typeof operator>;
export type MasterKind = "categories" | "areas" | "recycling-centers";
export type MasterRecord =
  z.infer<typeof category> | z.infer<typeof area> | z.infer<typeof center>;
const masterSchemas = {
  categories: category,
  areas: area,
  "recycling-centers": center,
};
const page = <T>(schema: z.ZodType<T>) =>
  z.object({ data: z.array(schema), meta });
const detail = <T>(schema: z.ZodType<T>) => z.object({ data: schema });
function query(values: Record<string, string | number | undefined>) {
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(values))
    if (value !== undefined && value !== "") params.set(key, String(value));
  return params.toString();
}
export async function getOverview(signal?: AbortSignal) {
  return (
    await requestJson("v1/admin/overview", detail(overview), {
      authenticated: true,
      signal,
    })
  ).data.data;
}
export async function getOperators(
  values: Record<string, string | number | undefined>,
  signal?: AbortSignal,
) {
  return (
    await requestJson("v1/admin/operators?" + query(values), page(operator), {
      authenticated: true,
      signal,
    })
  ).data;
}
export async function getOperator(id: string, signal?: AbortSignal) {
  return (
    await requestJson(
      "v1/admin/operators/" + encodeURIComponent(id),
      detail(operator),
      { authenticated: true, signal },
    )
  ).data.data;
}
export async function createOperator(input: {
  name: string;
  email: string;
  phone: string;
  password: string;
}) {
  return (
    await requestJson(
      "v1/admin/operators",
      detail(operator),
      {
        authenticated: true,
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(input),
      },
    )
  ).data.data;
}
export async function setOperatorActivity(
  id: string,
  isActive: boolean,
) {
  return (
    await requestJson(
      `v1/admin/operators/${encodeURIComponent(id)}/${isActive ? "activate" : "deactivate"}`,
      detail(operator),
      { authenticated: true, method: "POST" },
    )
  ).data.data;
}
export async function getMaster(
  kind: MasterKind,
  values: Record<string, string | number | undefined>,
  signal?: AbortSignal,
) {
  return (
    await requestJson(
      "v1/admin/" + kind + "?" + query(values),
      page(masterSchemas[kind] as z.ZodType<MasterRecord>),
      { authenticated: true, signal },
    )
  ).data;
}
export async function getMasterDetail(
  kind: MasterKind,
  id: string,
  signal?: AbortSignal,
) {
  return (
    await requestJson(
      "v1/admin/" + kind + "/" + encodeURIComponent(id),
      detail(masterSchemas[kind] as z.ZodType<MasterRecord>),
      { authenticated: true, signal },
    )
  ).data.data;
}
export async function saveMaster(
  kind: MasterKind,
  id: string | undefined,
  input: unknown,
) {
  return (
    await requestJson(
      "v1/admin/" + kind + (id ? "/" + encodeURIComponent(id) : ""),
      detail(masterSchemas[kind] as z.ZodType<MasterRecord>),
      {
        authenticated: true,
        method: id ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(input),
      },
    )
  ).data.data;
}
export async function deleteMaster(
  kind: Exclude<MasterKind, "recycling-centers">,
  id: string,
) {
  await requestJson(
    "v1/admin/" + kind + "/" + encodeURIComponent(id),
    z.undefined(),
    { authenticated: true, method: "DELETE" },
  );
}
export async function getAdminRequests(
  values: Record<string, string | number | undefined>,
  signal?: AbortSignal,
) {
  return (
    await requestJson(
      "v1/admin/requests?" + query(values),
      page(adminRequestSchema),
      { authenticated: true, signal },
    )
  ).data;
}
export async function getAdminRequest(id: string, signal?: AbortSignal) {
  return (
    await requestJson(
      "v1/admin/requests/" + encodeURIComponent(id),
      detail(adminRequestSchema),
      { authenticated: true, signal },
    )
  ).data.data;
}
export async function requestAction(
  id: string,
  action: "approve" | "reject" | "cancel" | "reassign",
  version: number,
  fields: Record<string, string> = {},
) {
  return (
    await requestJson(
      "v1/admin/requests/" + encodeURIComponent(id) + "/" + action,
      detail(adminRequestSchema),
      {
        authenticated: true,
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...fields, version }),
      },
    )
  ).data.data;
}
