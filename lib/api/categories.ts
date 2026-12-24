import { z } from "zod";
import { requestJson } from "@/lib/api/client";

const categorySchema = z.object({
  id: z.string(),
  name: z.string(),
  description: z.string(),
  acceptedExamples: z.array(z.string()),
  image: z.object({
    publicId: z.string(),
    url: z.string(),
    width: z.number().nullable().optional(),
    height: z.number().nullable().optional(),
  }),
  pricePerKg: z.string().regex(/^\d+(?:\.\d{1,2})?$/),
  isActive: z.boolean(),
});

const categoryPageSchema = z.object({
  data: z.array(categorySchema),
  meta: z.object({
    page: z.number().int(),
    limit: z.number().int(),
    total: z.number().int(),
    totalPages: z.number().int(),
  }),
});

export type Category = z.infer<typeof categorySchema>;
export type CategoryPage = z.infer<typeof categoryPageSchema>;

export async function getCategories(
  page: number,
  query: string,
  signal?: AbortSignal,
) {
  const params = new URLSearchParams({ page: String(page), limit: "20" });
  if (query) params.set("q", query);
  const result = await requestJson(
    "v1/categories?" + params.toString(),
    categoryPageSchema,
    { signal },
  );
  return result.data;
}

export async function getCategory(id: string, signal?: AbortSignal) {
  const result = await requestJson(
    "v1/categories/" + encodeURIComponent(id),
    z.object({ data: categorySchema }),
    { signal },
  );
  return result.data.data;
}
