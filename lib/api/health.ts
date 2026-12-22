import { z } from "zod";
import { ApiError, requestJson } from "@/lib/api/client";

const livenessSchema = z.object({
  data: z.object({
    status: z.literal("ok"),
    service: z.literal("smart-waste-server"),
  }),
});

const readinessSchema = z.object({
  data: z.discriminatedUnion("status", [
    z.object({
      status: z.literal("ready"),
      service: z.literal("smart-waste-server"),
      api: z.literal("running"),
      database: z.literal("connected"),
    }),
    z.object({
      status: z.literal("not_ready"),
      service: z.literal("smart-waste-server"),
      api: z.literal("running"),
      database: z.literal("disconnected"),
    }),
  ]),
});

export type LivenessResponse = z.infer<typeof livenessSchema>["data"];
export type ReadinessResponse = z.infer<typeof readinessSchema>["data"];

export async function getLiveness(
  signal?: AbortSignal,
): Promise<LivenessResponse> {
  const { data } = await requestJson("health", livenessSchema, { signal });
  return data.data;
}

export async function getReadiness(
  signal?: AbortSignal,
): Promise<ReadinessResponse> {
  const result = await requestJson("health/ready", readinessSchema, {
    signal,
    acceptedStatuses: [503],
  });
  if (
    (result.status === 200 && result.data.data.status === "ready") ||
    (result.status === 503 && result.data.data.status === "not_ready")
  ) {
    return result.data.data;
  }
  throw new ApiError(
    "invalid-response",
    "The API returned an inconsistent readiness response.",
    result.status,
  );
}
