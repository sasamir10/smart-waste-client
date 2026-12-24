"use client";

import { useCallback, useState } from "react";
import { getOperatorRequests, type OperatorFilters } from "@/lib/api/operator";
import { useResource } from "@/components/shared/use-resource";
import { PageHeader } from "@/components/shared/page-header";
import { EmptyState } from "@/components/shared/empty-state";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Pagination, ResultState } from "@/components/admin/common";
import { OperatorCard } from "./dashboard";

export function AssignedRequests({
  initialStatus = "",
  title = "Assigned requests",
}: {
  initialStatus?: string;
  title?: string;
}) {
  const [draft, setDraft] = useState<OperatorFilters>({
    order: "desc",
    requestStatus: initialStatus,
  });
  const [filters, setFilters] = useState<OperatorFilters>({
    order: "desc",
    requestStatus: initialStatus,
  });
  const [page, setPage] = useState(1);
  const load = useCallback(
    (signal: AbortSignal) =>
      getOperatorRequests({ ...filters, page, limit: 20 }, signal),
    [filters, page],
  );
  const result = useResource(load);
  return (
    <div className="space-y-5">
      <PageHeader
        title={title}
        description="Search and review your collection assignments."
      />
      <form
        className="space-y-4 rounded-xl border bg-card p-4"
        onSubmit={(e) => {
          e.preventDefault();
          setFilters({ ...draft, q: draft.q?.trim() });
          setPage(1);
        }}
      >
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          <div className="space-y-1">
            <Label htmlFor="operator-search">Request number</Label>
            <Input
              id="operator-search"
              value={draft.q ?? ""}
              onChange={(e) => setDraft({ ...draft, q: e.target.value })}
            />
          </div>
          <div className="space-y-1">
            <Label htmlFor="operator-status">Status</Label>
            <select
              id="operator-status"
              className="h-9 w-full rounded-lg border bg-background px-3"
              value={draft.requestStatus ?? ""}
              onChange={(e) =>
                setDraft({ ...draft, requestStatus: e.target.value })
              }
            >
              <option value="">All statuses</option>
              {[
                "APPROVED",
                "SCHEDULED",
                "COLLECTED",
                "AWAITING_PAYMENT",
                "PAID",
                "COMPLETED",
                "CANCELLED",
                "REJECTED",
                "REQUESTED",
              ].map((s) => (
                <option key={s}>{s}</option>
              ))}
            </select>
          </div>
          <div className="space-y-1">
            <Label htmlFor="operator-date">Scheduled date</Label>
            <Input
              id="operator-date"
              type="date"
              value={draft.scheduledDate ?? ""}
              onChange={(e) =>
                setDraft({ ...draft, scheduledDate: e.target.value })
              }
            />
          </div>
          <div className="space-y-1">
            <Label htmlFor="operator-slot">Scheduled slot</Label>
            <select
              id="operator-slot"
              className="h-9 w-full rounded-lg border bg-background px-3"
              value={draft.slot ?? ""}
              onChange={(e) => setDraft({ ...draft, slot: e.target.value })}
            >
              <option value="">All slots</option>
              {["MORNING", "AFTERNOON", "EVENING"].map((s) => (
                <option key={s}>{s}</option>
              ))}
            </select>
          </div>
          <div className="space-y-1">
            <Label htmlFor="operator-area">Area ID (optional)</Label>
            <Input
              id="operator-area"
              value={draft.areaId ?? ""}
              onChange={(e) => setDraft({ ...draft, areaId: e.target.value })}
            />
          </div>
          <div className="space-y-1">
            <Label htmlFor="operator-order">Created date order</Label>
            <select
              id="operator-order"
              className="h-9 w-full rounded-lg border bg-background px-3"
              value={draft.order ?? "desc"}
              onChange={(e) =>
                setDraft({ ...draft, order: e.target.value as "asc" | "desc" })
              }
            >
              <option value="desc">Newest first</option>
              <option value="asc">Oldest first</option>
            </select>
          </div>
        </div>
        <div className="flex gap-2">
          <Button type="submit">Apply filters</Button>
          <Button
            type="button"
            variant="outline"
            onClick={() => {
              setDraft({ order: "desc" });
              setFilters({ order: "desc" });
              setPage(1);
            }}
          >
            Reset
          </Button>
        </div>
      </form>
      <ResultState {...result}>
        {!result.data?.data.length ? (
          <EmptyState title="No assigned requests found" />
        ) : (
          result.data.data.map((request) => (
            <OperatorCard key={request.id} request={request} />
          ))
        )}
        <Pagination
          page={page}
          totalPages={result.data?.meta.totalPages ?? 0}
          onPage={setPage}
        />
      </ResultState>
    </div>
  );
}
