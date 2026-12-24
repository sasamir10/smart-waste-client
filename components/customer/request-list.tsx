"use client";

import Link from "next/link";
import { useCallback, useState } from "react";
import {
  getRequests,
  type CollectionRequest,
  type RequestStatus,
} from "@/lib/api/customer";
import { useResource } from "@/components/shared/use-resource";
import { PageHeader } from "@/components/shared/page-header";
import { LoadingState } from "@/components/shared/loading-state";
import { EmptyState } from "@/components/shared/empty-state";
import { StatusBadge } from "@/components/shared/status-badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { pickupSlots } from "@/lib/pickup-draft";

export const statuses: RequestStatus[] = [
  "REQUESTED",
  "APPROVED",
  "REJECTED",
  "SCHEDULED",
  "COLLECTED",
  "AWAITING_PAYMENT",
  "PAID",
  "COMPLETED",
  "CANCELLED",
];
export function RequestCard({ request }: { request: CollectionRequest }) {
  return (
    <article className="space-y-3 rounded-xl border bg-card p-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h3 className="font-semibold">{request.requestNumber}</h3>
          <p className="text-sm text-muted-foreground">
            Created {request.createdAt.slice(0, 10)}
          </p>
        </div>
        <Button
          variant="outline"
          render={<Link href={"/dashboard/requests/" + request.id} />}
        >
          View details
        </Button>
      </div>
      <div className="flex flex-wrap gap-2">
        <StatusBadge tone="info">
          {request.requestStatus.replaceAll("_", " ")}
        </StatusBadge>
        <StatusBadge
          tone={request.paymentStatus === "PAID" ? "success" : "neutral"}
        >
          Payment · {request.paymentStatus}
        </StatusBadge>
      </div>
      <p className="text-sm text-muted-foreground">
        {request.categories.map((c) => c.categoryName).join(", ")}
      </p>
      <p className="text-sm">
        Pickup{" "}
        {request.schedule
          ? request.schedule.date.slice(0, 10)
          : request.pickup.preferredDate.slice(0, 10)}{" "}
        · {request.schedule?.slot ?? request.pickup.preferredSlot}{" "}
        {pickupSlots[request.schedule?.slot ?? request.pickup.preferredSlot]}
      </p>
      <p className="text-sm">
        Estimated BDT {request.estimatedFee}
        {request.finalFee ? " · Final BDT " + request.finalFee : ""}
      </p>
    </article>
  );
}

export function RequestHistory() {
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState<RequestStatus | "">("");
  const [order, setOrder] = useState<"asc" | "desc">("desc");
  const load = useCallback(
    (signal: AbortSignal) =>
      getRequests(
        { page, q: query, status: status || undefined, order },
        signal,
      ),
    [page, query, status, order],
  );
  const { data, error, loading, retry } = useResource(load);
  return (
    <div className="space-y-5">
      <PageHeader
        title="My requests"
        description="Search your collection requests and view their progress."
      />
      <form
        className="flex flex-wrap gap-3"
        onSubmit={(e) => {
          e.preventDefault();
          setPage(1);
          setQuery(search.trim());
        }}
      >
        <Input
          aria-label="Request number"
          placeholder="Search request number"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="max-w-xs"
        />
        <Button type="submit">Search</Button>
        <select
          aria-label="Request status"
          className="rounded-lg border bg-card px-3 text-sm"
          value={status}
          onChange={(e) => {
            setStatus(e.target.value as RequestStatus | "");
            setPage(1);
          }}
        >
          <option value="">All statuses</option>
          {statuses.map((s) => (
            <option key={s}>{s}</option>
          ))}
        </select>
        <select
          aria-label="Date order"
          className="rounded-lg border bg-card px-3 text-sm"
          value={order}
          onChange={(e) => {
            setOrder(e.target.value as "asc" | "desc");
            setPage(1);
          }}
        >
          <option value="desc">Newest first</option>
          <option value="asc">Oldest first</option>
        </select>
      </form>
      {loading ? (
        <LoadingState label="Loading requests" />
      ) : error ? (
        <div role="alert">
          <p>{error}</p>
          <Button variant="outline" onClick={retry}>
            Try again
          </Button>
        </div>
      ) : !data?.data.length ? (
        <EmptyState
          title="No requests found"
          description="Your collection requests will appear here."
          action={
            <Button render={<Link href="/dashboard/request-pickup" />}>
              Request pickup
            </Button>
          }
        />
      ) : (
        <div className="space-y-3">
          {data.data.map((request) => (
            <RequestCard key={request.id} request={request} />
          ))}
        </div>
      )}
      {data && data.meta.totalPages > 1 && (
        <div className="flex items-center gap-3">
          <Button
            variant="outline"
            disabled={page <= 1}
            onClick={() => setPage(page - 1)}
          >
            Previous
          </Button>
          <span className="text-sm">
            Page {page} of {data.meta.totalPages}
          </span>
          <Button
            variant="outline"
            disabled={page >= data.meta.totalPages}
            onClick={() => setPage(page + 1)}
          >
            Next
          </Button>
        </div>
      )}
    </div>
  );
}
