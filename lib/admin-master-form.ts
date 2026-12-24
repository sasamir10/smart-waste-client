import { z } from "zod";
import type { MasterKind, MasterRecord } from "./api/admin";

const requiredText = z.string().trim().min(1, "Required");
const formSchema = z.object({
  name: requiredText,
  description: z.string(),
  cityOrDistrict: z.string(),
  location: z.string(),
  examples: z.string(),
  price: z.string(),
  imageId: z.string(),
  imageUrl: z.string(),
  isActive: z.boolean(),
});
export type FormValues = z.infer<typeof formSchema>;

export function initialMasterValues(record?: MasterRecord): FormValues {
  return {
    name: record?.name ?? "",
    isActive: record?.isActive ?? true,
    description: record && "description" in record ? record.description : "",
    cityOrDistrict:
      record && "cityOrDistrict" in record ? record.cityOrDistrict : "",
    location: record && "location" in record ? (record.location ?? "") : "",
    examples:
      record && "acceptedExamples" in record
        ? record.acceptedExamples.join("\n")
        : "",
    price: record && "pricePerKg" in record ? record.pricePerKg : "",
    imageId: record && "image" in record ? record.image.publicId : "",
    imageUrl: record && "image" in record ? record.image.url : "",
  };
}

export function buildMasterInput(
  kind: MasterKind,
  values: FormValues,
  record?: MasterRecord,
) {
  const parsed = formSchema.safeParse(values);
  if (!parsed.success) return { error: "Enter a name." } as const;
  const name = values.name.trim();
  const isActive = values.isActive;
  if (kind === "categories") {
    const acceptedExamples = values.examples
      .split("\n")
      .map((v) => v.trim())
      .filter(Boolean);
    if (
      !values.description.trim() ||
      !acceptedExamples.length ||
      !values.imageId.trim() ||
      !z.url().safeParse(values.imageUrl.trim()).success ||
      !/^\d+(?:\.\d{1,2})?$/.test(values.price)
    ) {
      return {
        error:
          "Provide a description, accepted examples, valid image reference and non-negative price with up to two decimals.",
      } as const;
    }
    return {
      input: {
        name,
        isActive,
        description: values.description.trim(),
        acceptedExamples,
        pricePerKg: values.price,
        image:
          record &&
          "image" in record &&
          record.image.publicId === values.imageId.trim() &&
          record.image.url === values.imageUrl.trim()
            ? record.image
            : { publicId: values.imageId.trim(), url: values.imageUrl.trim() },
      },
    } as const;
  }
  if (kind === "areas") {
    if (!values.cityOrDistrict.trim() || !values.description.trim())
      return { error: "Enter a city or district and description." } as const;
    return {
      input: {
        name,
        isActive,
        cityOrDistrict: values.cityOrDistrict.trim(),
        description: values.description.trim(),
      },
    } as const;
  }
  return {
    input: {
      name,
      isActive,
      ...(values.location.trim()
        ? { location: values.location.trim() }
        : { location: null }),
    },
  } as const;
}
