import type { RecyclingSummaryRecord } from "@/lib/api/customer";
import { StatusBadge } from "@/components/shared/status-badge";

type CategoryInfo = {
  categoryId: string;
  categoryName: string;
};

export function RecyclingSummaryList({
  records,
  categories,
}: {
  records?: readonly RecyclingSummaryRecord[];
  categories: readonly CategoryInfo[];
}) {
  if (!records || records.length === 0) return null;

  const categoryNames = new Map(
    categories.map((item) => [item.categoryId, item.categoryName]),
  );

  return (
    <section className="space-y-3 rounded-xl border bg-card p-5">
      <h2 className="text-xl font-semibold">Recycling summary</h2>
      <div className="space-y-3">
        {records.map((record) => {
          const centerName =
            record.centerId && typeof record.centerId === "object"
              ? record.centerId.name
              : null;
          return (
            <div key={record.id} className="space-y-1 border-b pb-3 last:border-b-0 last:pb-0">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="font-medium">
                  {categoryNames.get(record.categoryId) ?? record.categoryId}
                </p>
                <StatusBadge
                  tone={record.status === "PROCESSED" ? "success" : "neutral"}
                >
                  {record.status}
                </StatusBadge>
              </div>
              <p className="text-sm text-muted-foreground">
                Actual {record.actualKg} kg · Recyclable {record.recyclableKg} kg
                · Non-recyclable {record.nonRecyclableKg} kg
              </p>
              {centerName && (
                <p className="text-sm">Recycling center · {centerName}</p>
              )}
              {record.notes && (
                <p className="text-sm text-muted-foreground">
                  Notes · {record.notes}
                </p>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
}
