import type { RecyclingSummaryRecord } from "@/lib/api/customer";
import { buildRecyclingSummaryItems } from "@/lib/customer-payments";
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
  const items = buildRecyclingSummaryItems(records, categories);

  return (
    <section className="space-y-3 rounded-xl border bg-card p-5">
      <h2 className="text-xl font-semibold">Recycling summary</h2>
      {items.length === 0 ? (
        <p className="text-sm text-muted-foreground">
          No recycling records are available for this request yet.
        </p>
      ) : (
        <div className="space-y-3">
          {items.map((item) => (
            <div
              key={item.id}
              className="space-y-1 border-b pb-3 last:border-b-0 last:pb-0"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="font-medium">{item.categoryName}</p>
                <StatusBadge
                  tone={item.status === "PROCESSED" ? "success" : "neutral"}
                >
                  {item.status}
                </StatusBadge>
              </div>
              <p className="text-sm text-muted-foreground">
                Actual {item.actualKg} kg · Recyclable {item.recyclableKg} kg ·
                Non-recyclable {item.nonRecyclableKg} kg
              </p>
              {item.centerName && (
                <p className="text-sm">Recycling center · {item.centerName}</p>
              )}
              {item.notes && (
                <p className="text-sm text-muted-foreground">
                  Notes · {item.notes}
                </p>
              )}
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
