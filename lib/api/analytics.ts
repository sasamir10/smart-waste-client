import { z } from "zod";
import { requestJson } from "@/lib/api/client";

const decimal = z.string();
const count = z.number().int().nonnegative();
const weights = {
  kg: decimal,
  recyclableKg: decimal,
  nonRecyclableKg: decimal,
};
const statusCount = z.object({ status: z.string(), count });
const analytics = z.object({
  range: z.object({ from: z.string(), to: z.string(), timezone: z.string() }),
  platform: z.object({
    customers: count,
    activeOperators: count,
    categories: count,
    areas: count,
    centers: count,
  }),
  requests: z.object({
    total: count,
    pendingPayments: count,
    statuses: z.array(statusCount),
    areas: z.array(z.object({ id: z.string(), count })),
    paymentStatuses: z.array(statusCount),
  }),
  collections: z.object({
    total: count,
    kg: decimal,
    monthly: z.array(z.object({ month: z.string(), count, kg: decimal })),
    completedMonthly: z.array(z.object({ month: z.string(), count })),
    areas: z.array(
      z.object({
        id: z.string(),
        name: z.string().nullable(),
        count,
        completed: count,
        kg: decimal,
      }),
    ),
    categories: z.array(
      z.object({ id: z.string(), name: z.string(), count, kg: decimal }),
    ),
    trends: z.array(
      z.object({
        month: z.string(),
        id: z.string(),
        name: z.string(),
        kg: decimal,
      }),
    ),
  }),
  revenue: z.object({
    amount: decimal,
    count,
    monthly: z.array(z.object({ month: z.string(), amount: decimal, count })),
    providers: z.array(
      z.object({ method: z.string(), amount: decimal, count }),
    ),
    attempts: z.array(statusCount),
  }),
  recycling: z.object({
    ...weights,
    count,
    pending: count,
    centers: z.array(
      z.object({
        id: z.string().nullable(),
        name: z.string().nullable(),
        count,
        ...weights,
      }),
    ),
    categories: z.array(z.object({ id: z.string(), count, ...weights })),
  }),
});

export async function getAnalytics(
  from: string,
  to: string,
  signal?: AbortSignal,
) {
  const params = new URLSearchParams();
  if (from) params.set("from", from);
  if (to) params.set("to", to);
  return (
    await requestJson(
      "v1/admin/analytics?" + params,
      z.object({ data: analytics }),
      { authenticated: true, signal },
    )
  ).data.data;
}
