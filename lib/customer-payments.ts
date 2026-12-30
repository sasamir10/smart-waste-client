import type { CustomerPayment } from "@/lib/api/phase7";
import type { RecyclingSummaryRecord } from "@/lib/api/customer";

export function buildRecyclingSummaryItems(
  records: readonly RecyclingSummaryRecord[] | undefined,
  categories: readonly { categoryId: string; categoryName: string }[],
) {
  if (!records || records.length === 0) return [];
  const categoryNames = new Map(
    categories.map((item) => [item.categoryId, item.categoryName]),
  );
  return records.map((record) => ({
    id: record.id,
    categoryName: categoryNames.get(record.categoryId) ?? record.categoryId,
    status: record.status,
    actualKg: record.actualKg,
    recyclableKg: record.recyclableKg,
    nonRecyclableKg: record.nonRecyclableKg,
    centerName:
      record.centerId && typeof record.centerId === "object"
        ? record.centerId.name
        : null,
    notes: record.notes ?? null,
  }));
}

export function getPaymentRequestReference(
  payment: Pick<CustomerPayment, "requestId">,
) {
  const ref = payment.requestId;
  if (!ref) {
    return {
      requestId: null,
      requestHref: null,
      requestNumber: null,
      requestDate: null,
    };
  }
  if (typeof ref === "string") {
    const trimmed = ref.trim();
    return {
      requestId: trimmed || null,
      requestHref: trimmed
        ? `/dashboard/requests/${encodeURIComponent(trimmed)}`
        : null,
      requestNumber: null,
      requestDate: null,
    };
  }
  const id = ref.id.trim();
  return {
    requestId: id || null,
    requestHref: id ? `/dashboard/requests/${encodeURIComponent(id)}` : null,
    requestNumber: ref.requestNumber.trim() || null,
    requestDate: ref.createdAt ?? null,
  };
}

export function formatPaymentMethod(method?: string | null) {
  const trimmed = method?.trim();
  return trimmed ? trimmed : "Not recorded";
}

export function formatDhakaDate(isoDate?: string | null) {
  if (!isoDate) return null;
  const parsed = new Date(isoDate);
  if (Number.isNaN(parsed.getTime())) return null;
  return parsed.toLocaleDateString("en-GB", {
    timeZone: "Asia/Dhaka",
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}
