"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  completeOperatorRecycling,
  createOperatorRecyclingRecord,
  getOperatorRecyclingCenters,
  getOperatorRecyclingRequests,
  processOperatorRecyclingRecord,
  updateOperatorRecyclingRecord,
  type OperatorRecyclingCenter,
  type OperatorRequest,
} from "@/lib/api/operator";
import type { RecyclingSummaryRecord } from "@/lib/api/customer";
import { reconcilesInGrams } from "@/lib/operator-collection";
import { PageHeader } from "@/components/shared/page-header";
import { LoadingState } from "@/components/shared/loading-state";
import { EmptyState } from "@/components/shared/empty-state";
import { StatusBadge } from "@/components/shared/status-badge";
import { ImageUpload } from "@/components/shared/image-upload";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

type CategoryDraft = {
  recyclableKg: string;
  nonRecyclableKg: string;
  centerId: string;
  notes: string;
};

function centerIdFromRecord(record?: RecyclingSummaryRecord) {
  if (!record?.centerId) return "";
  return typeof record.centerId === "string"
    ? record.centerId
    : record.centerId.id;
}

function centerNameFromRecord(record?: RecyclingSummaryRecord) {
  if (!record?.centerId || typeof record.centerId !== "object") return null;
  return record.centerId.name;
}

function CategoryRecyclingRow({
  requestId,
  requestStatus,
  category,
  record,
  centers,
  onChanged,
}: {
  requestId: string;
  requestStatus: OperatorRequest["requestStatus"];
  category: OperatorRequest["categories"][number];
  record?: RecyclingSummaryRecord;
  centers: OperatorRecyclingCenter[];
  onChanged: () => Promise<void>;
}) {
  const [editing, setEditing] = useState(!record);
  const [draft, setDraft] = useState<CategoryDraft>(() => ({
    recyclableKg: record?.recyclableKg ?? category.actualKg ?? "0.000",
    nonRecyclableKg: record?.nonRecyclableKg ?? "0.000",
    centerId: centerIdFromRecord(record),
    notes: record?.notes ?? "",
  }));
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const actualKg = category.actualKg ?? "0.000";
  const canModify =
    requestStatus === "PAID" && (!record || record.status === "PENDING");

  async function save() {
    setError("");
    if (!reconcilesInGrams(actualKg, draft.recyclableKg, draft.nonRecyclableKg)) {
      setError(
        `Recyclable + Non-recyclable weight must equal ${actualKg} kg (up to 3 decimal places).`,
      );
      return;
    }
    setBusy(true);
    try {
      const payload = {
        categoryId: category.categoryId,
        recyclableKg: draft.recyclableKg.trim(),
        nonRecyclableKg: draft.nonRecyclableKg.trim(),
        centerId: draft.centerId || null,
        ...(draft.notes.trim() ? { notes: draft.notes.trim() } : {}),
      };
      if (record) {
        await updateOperatorRecyclingRecord(requestId, record.id, payload);
      } else {
        await createOperatorRecyclingRecord(requestId, payload);
      }
      setEditing(false);
      await onChanged();
    } catch (reason) {
      setError(
        reason instanceof Error
          ? reason.message
          : "Could not save recycling record.",
      );
    } finally {
      setBusy(false);
    }
  }

  async function markProcessed() {
    if (!record) return;
    setError("");
    setBusy(true);
    try {
      await processOperatorRecyclingRecord(requestId, record.id);
      await onChanged();
    } catch (reason) {
      setError(
        reason instanceof Error
          ? reason.message
          : "Could not mark record as processed.",
      );
    } finally {
      setBusy(false);
    }
  }

  const centerName = centerNameFromRecord(record);

  return (
    <div className="space-y-3 rounded-lg border bg-background p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <p className="font-medium">{category.categoryName}</p>
          <p className="text-sm text-muted-foreground">
            Actual collected: {actualKg} kg
          </p>
        </div>
        <StatusBadge
          tone={
            record?.status === "PROCESSED"
              ? "success"
              : record?.status === "PENDING"
                ? "warning"
                : "neutral"
          }
        >
          {record?.status ?? "NOT RECORDED"}
        </StatusBadge>
      </div>

      {record && !editing && (
        <div className="space-y-1 text-sm">
          <p>
            Recyclable: <strong>{record.recyclableKg} kg</strong> ·
            Non-recyclable: <strong>{record.nonRecyclableKg} kg</strong>
          </p>
          {centerName && <p>Recycling center: {centerName}</p>}
          {record.notes && (
            <p className="text-muted-foreground">Notes: {record.notes}</p>
          )}
        </div>
      )}

      {canModify && editing && (
        <div className="space-y-3">
          <div className="grid gap-3 sm:grid-cols-3">
            <div className="space-y-1">
              <Label htmlFor={`rec-${requestId}-${category.categoryId}`}>
                Recyclable (kg)
              </Label>
              <Input
                id={`rec-${requestId}-${category.categoryId}`}
                value={draft.recyclableKg}
                onChange={(e) =>
                  setDraft((d) => ({ ...d, recyclableKg: e.target.value }))
                }
              />
            </div>
            <div className="space-y-1">
              <Label htmlFor={`non-${requestId}-${category.categoryId}`}>
                Non-recyclable (kg)
              </Label>
              <Input
                id={`non-${requestId}-${category.categoryId}`}
                value={draft.nonRecyclableKg}
                onChange={(e) =>
                  setDraft((d) => ({ ...d, nonRecyclableKg: e.target.value }))
                }
              />
            </div>
            <div className="space-y-1">
              <Label htmlFor={`ctr-${requestId}-${category.categoryId}`}>
                Recycling center (optional)
              </Label>
              <select
                id={`ctr-${requestId}-${category.categoryId}`}
                className="h-9 w-full rounded-lg border bg-card px-3 text-sm"
                value={draft.centerId}
                onChange={(e) =>
                  setDraft((d) => ({ ...d, centerId: e.target.value }))
                }
              >
                <option value="">No center</option>
                {centers.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>
          </div>
          <div className="space-y-1">
            <Label htmlFor={`notes-${requestId}-${category.categoryId}`}>
              Processing notes (optional)
            </Label>
            <Input
              id={`notes-${requestId}-${category.categoryId}`}
              value={draft.notes}
              onChange={(e) =>
                setDraft((d) => ({ ...d, notes: e.target.value }))
              }
            />
          </div>
          <div className="flex flex-wrap gap-2">
            <Button disabled={busy} onClick={() => void save()}>
              {busy ? "Saving..." : record ? "Save changes" : "Save recycling record"}
            </Button>
            {record && (
              <Button
                variant="outline"
                disabled={busy}
                onClick={() => setEditing(false)}
              >
                Cancel
              </Button>
            )}
          </div>
        </div>
      )}

      {canModify && record && !editing && (
        <div className="flex flex-wrap gap-2">
          <Button
            variant="outline"
            disabled={busy}
            onClick={() => setEditing(true)}
          >
            Edit split
          </Button>
          <Button disabled={busy} onClick={() => void markProcessed()}>
            {busy ? "Processing..." : "Mark processed"}
          </Button>
        </div>
      )}

      {requestStatus === "PAID" && record && !editing && (
        <ImageUpload
          purpose="RECYCLING_EVIDENCE"
          recordId={record.id}
          label="Upload recycling evidence"
          onUploaded={() => void onChanged()}
        />
      )}

      {error && (
        <p role="alert" className="text-sm text-destructive">
          {error}
        </p>
      )}
    </div>
  );
}

export function OperatorRecycling() {
  const [data, setData] = useState<Awaited<
    ReturnType<typeof getOperatorRecyclingRequests>
  > | null>(null);
  const [centers, setCenters] = useState<OperatorRecyclingCenter[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [actionMessage, setActionMessage] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [completingId, setCompletingId] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const [reqPage, activeCenters] = await Promise.all([
        getOperatorRecyclingRequests({
          page,
          requestStatus: statusFilter || undefined,
          q: search.trim() || undefined,
        }),
        getOperatorRecyclingCenters(),
      ]);
      setData(reqPage);
      setCenters(activeCenters);
    } catch (reason) {
      setError(
        reason instanceof Error
          ? reason.message
          : "Could not load assigned recycling work.",
      );
    } finally {
      setLoading(false);
    }
  }, [page, statusFilter, search]);

  useEffect(() => {
    const frame = window.requestAnimationFrame(() => {
      void load();
    });
    return () => window.cancelAnimationFrame(frame);
  }, [load]);

  async function completeRequest(requestId: string) {
    setActionMessage("");
    setError("");
    setCompletingId(requestId);
    try {
      await completeOperatorRecycling(requestId);
      setActionMessage("Collection marked as COMPLETED.");
      await load();
    } catch (reason) {
      setError(
        reason instanceof Error
          ? reason.message
          : "Could not complete collection.",
      );
    } finally {
      setCompletingId(null);
    }
  }

  return (
    <div className="space-y-5">
      <PageHeader
        title="Waste sorting and recycling"
        description="Record recyclable and non-recyclable weights for your paid assigned requests, process each category, and complete collection."
      />

      <form
        className="flex flex-wrap gap-3"
        onSubmit={(event) => {
          event.preventDefault();
          setPage(1);
          void load();
        }}
      >
        <Input
          aria-label="Search request number"
          placeholder="Search request number"
          className="max-w-xs"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <select
          aria-label="Request status"
          className="rounded-lg border bg-card px-3 py-2 text-sm"
          value={statusFilter}
          onChange={(e) => {
            setStatusFilter(e.target.value);
            setPage(1);
          }}
        >
          <option value="">Paid &amp; Completed</option>
          <option value="PAID">Paid (Ready for recycling)</option>
          <option value="COMPLETED">Completed</option>
        </select>
        <Button type="submit" variant="outline">
          Filter
        </Button>
      </form>

      {actionMessage && (
        <p role="status" className="rounded-lg border bg-card p-3 text-sm text-success">
          {actionMessage}
        </p>
      )}
      {error && (
        <p role="alert" className="rounded-lg border bg-destructive-surface p-3 text-sm text-destructive">
          {error}
        </p>
      )}

      {loading ? (
        <LoadingState label="Loading paid recycling requests" />
      ) : !data?.data.length ? (
        <EmptyState
          title="No paid requests awaiting recycling"
          description="Only assigned requests with verified PAID status appear here for sorting and recycling."
        />
      ) : (
        <div className="space-y-4">
          {data.data.map((req) => {
            const records = req.recyclingRecords ?? [];
            const byCategory = new Map(
              records.map((r) => [r.categoryId, r]),
            );
            const allProcessed =
              req.categories.length > 0 &&
              req.categories.every(
                (c) => byCategory.get(c.categoryId)?.status === "PROCESSED",
              );

            return (
              <article
                key={req.id}
                className="space-y-4 rounded-xl border bg-card p-5"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <Link
                      href={`/operator/requests/${req.id}`}
                      className="text-lg font-semibold text-primary underline-offset-4 hover:underline"
                    >
                      {req.requestNumber}
                    </Link>
                    <p className="text-sm text-muted-foreground">
                      {req.customerSnapshot
                        ? `${req.customerSnapshot.name} · ${req.customerSnapshot.phone}`
                        : "Assigned request"}{" "}
                      · {req.pickup.cityOrArea}
                    </p>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <StatusBadge
                      tone={
                        req.requestStatus === "COMPLETED" ? "success" : "info"
                      }
                    >
                      {req.requestStatus}
                    </StatusBadge>
                    <StatusBadge tone="success">
                      Payment · {req.paymentStatus}
                    </StatusBadge>
                  </div>
                </div>

                <div className="space-y-3">
                  {req.categories.map((cat) => {
                    const rec = byCategory.get(cat.categoryId);
                    const rowKey = `${cat.categoryId}-${rec?.id ?? "new"}-${rec?.status ?? ""}-${rec?.recyclableKg ?? ""}-${rec?.nonRecyclableKg ?? ""}-${centerIdFromRecord(rec)}-${rec?.notes ?? ""}`;
                    return (
                      <CategoryRecyclingRow
                        key={rowKey}
                        requestId={req.id}
                        requestStatus={req.requestStatus}
                        category={cat}
                        record={rec}
                        centers={centers}
                        onChanged={load}
                      />
                    );
                  })}
                </div>

                {req.requestStatus === "PAID" && (
                  <div className="flex flex-wrap items-center justify-between gap-3 border-t pt-3">
                    <p className="text-sm text-muted-foreground">
                      {allProcessed
                        ? "All categories are processed. Ready to complete."
                        : "Process every collected category before completing."}
                    </p>
                    <Button
                      disabled={!allProcessed || completingId === req.id}
                      onClick={() => void completeRequest(req.id)}
                    >
                      {completingId === req.id
                        ? "Completing..."
                        : "Complete collection"}
                    </Button>
                  </div>
                )}
              </article>
            );
          })}

          {data.meta.totalPages > 1 && (
            <div className="flex items-center justify-between pt-2">
              <Button
                variant="outline"
                disabled={page <= 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
              >
                Previous
              </Button>
              <span className="text-sm text-muted-foreground">
                Page {data.meta.page} of {data.meta.totalPages}
              </span>
              <Button
                variant="outline"
                disabled={page >= data.meta.totalPages}
                onClick={() => setPage((p) => p + 1)}
              >
                Next
              </Button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
