"use client";

import { useCallback, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  adminRequestFilterQuery,
  type AdminRequestFilters as Filters,
} from "@/lib/admin-request-filters";
import {
  adminRequestSchema,
  getAdminRequest,
  getAdminRequests,
  getMaster,
  getMasterDetail,
  getOperator,
  requestAction,
} from "@/lib/api/admin";
import { pickupSlots } from "@/lib/pickup-draft";
import { useResource } from "@/components/shared/use-resource";
import { PageHeader } from "@/components/shared/page-header";
import { EmptyState } from "@/components/shared/empty-state";
import { StatusBadge } from "@/components/shared/status-badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { ConfirmAction, Pagination, ResultState } from "./common";
import { OperatorPicker } from "./operators";
import { RecyclingSummaryList } from "@/components/shared/recycling-summary-list";

async function loadAreas(signal: AbortSignal) {
  const items: { id: string; name: string }[] = [];
  for (let page = 1, pages = 1; page <= pages; page++) {
    const result = await getMaster(
      "areas",
      { page, limit: 100, sort: "name" },
      signal,
    );
    items.push(...result.data);
    pages = result.meta.totalPages;
  }
  return items;
}

export function AdminRequests({
  initialFilters: initial,
  initialPage,
}: {
  initialFilters: Filters;
  initialPage: number;
}) {
  const router = useRouter();
  const [draft, setDraft] = useState(initial);
  const [filters, setFilters] = useState(initial);
  const [page, setPage] = useState(initialPage);
  const [error, setError] = useState("");
  const areas = useResource(loadAreas);
  const load = useCallback(
    (signal: AbortSignal) =>
      getAdminRequests(
        {
          page,
          limit: 20,
          q: filters.q,
          requestStatus: filters.requestStatus,
          paymentStatus: filters.paymentStatus,
          areaId: filters.areaId,
          operatorId: filters.operatorId,
          order: filters.order,
          createdFrom: filters.from
            ? new Date(filters.from + "T00:00:00+06:00").toISOString()
            : undefined,
          createdTo: filters.to
            ? new Date(filters.to + "T23:59:59.999+06:00").toISOString()
            : undefined,
        },
        signal,
      ),
    [page, filters],
  );
  const result = useResource(load);
  function change(key: keyof Filters, value: string) {
    setDraft((current) => ({ ...current, [key]: value }));
  }
  function navigate(next: Filters, nextPage: number) {
    const query = adminRequestFilterQuery(next, nextPage);
    router.push("/admin/requests" + (query ? "?" + query : ""), {
      scroll: false,
    });
  }
  return (
    <div className="space-y-5">
      <PageHeader
        title="Collection requests"
        description="Review requests and track their current status."
      />
      <form
        className="space-y-4 rounded-xl border bg-card p-4"
        onSubmit={(e) => {
          e.preventDefault();
          if (draft.from && draft.to && draft.from > draft.to) {
            setError("End date must follow the start date.");
            return;
          }
          setError("");
          setPage(1);
          const next = { ...draft, q: draft.q.trim() };
          setFilters(next);
          navigate(next, 1);
        }}
      >
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          <div className="space-y-1">
            <Label htmlFor="admin-search">Request number or customer</Label>
            <Input
              id="admin-search"
              value={draft.q}
              onChange={(e) => change("q", e.target.value)}
            />
          </div>
          <div className="space-y-1">
            <Label htmlFor="request-status">Request status</Label>
            <select
              id="request-status"
              className="h-9 w-full rounded-lg border bg-background px-3"
              value={draft.requestStatus}
              onChange={(e) => change("requestStatus", e.target.value)}
            >
              <option value="">All statuses</option>
              {adminRequestSchema.shape.requestStatus.options.map((s) => (
                <option key={s}>{s}</option>
              ))}
            </select>
          </div>
          <div className="space-y-1">
            <Label htmlFor="payment-status">Payment status</Label>
            <select
              id="payment-status"
              className="h-9 w-full rounded-lg border bg-background px-3"
              value={draft.paymentStatus}
              onChange={(e) => change("paymentStatus", e.target.value)}
            >
              <option value="">All statuses</option>
              {adminRequestSchema.shape.paymentStatus.options.map((s) => (
                <option key={s}>{s}</option>
              ))}
            </select>
          </div>
          <div className="space-y-1">
            <Label htmlFor="request-area">Collection area</Label>
            <select
              id="request-area"
              className="h-9 w-full rounded-lg border bg-background px-3"
              value={draft.areaId}
              onChange={(e) => change("areaId", e.target.value)}
            >
              <option value="">All areas</option>
              {areas.data?.map((a) => (
                <option key={a.id} value={a.id}>
                  {a.name}
                </option>
              ))}
            </select>
            {areas.error && (
              <button
                type="button"
                className="text-sm underline"
                onClick={areas.retry}
              >
                Retry areas
              </button>
            )}
          </div>
          {(["from", "to"] as const).map((key) => (
            <div key={key} className="space-y-1">
              <Label htmlFor={"date-" + key}>
                {key === "from" ? "Created from" : "Created through"} (Dhaka)
              </Label>
              <Input
                id={"date-" + key}
                type="date"
                value={draft[key]}
                onChange={(e) => change(key, e.target.value)}
              />
            </div>
          ))}
          <div className="space-y-1">
            <Label htmlFor="request-order">Date order</Label>
            <select
              id="request-order"
              className="h-9 w-full rounded-lg border bg-background px-3"
              value={draft.order}
              onChange={(e) => change("order", e.target.value)}
            >
              <option value="desc">Newest first</option>
              <option value="asc">Oldest first</option>
            </select>
          </div>
        </div>
        <details>
          <summary className="cursor-pointer text-sm font-medium">
            Filter by assigned Operator
          </summary>
          <OperatorPicker
            value={draft.operatorId}
            onChange={(id) => change("operatorId", id)}
          />
        </details>
        {error && (
          <p role="alert" className="text-destructive">
            {error}
          </p>
        )}
        <div className="flex gap-2">
          <Button type="submit">Apply filters</Button>
          <Button
            type="button"
            variant="outline"
            onClick={() => {
              const cleared = { ...initial, operatorId: "" };
              setDraft(cleared);
              setFilters(cleared);
              setPage(1);
              setError("");
              navigate(cleared, 1);
            }}
          >
            Reset
          </Button>
        </div>
      </form>
      <ResultState {...result}>
        {!result.data?.data.length ? (
          <EmptyState
            title="No requests found"
            description="Try changing the filters."
          />
        ) : (
          result.data.data.map((request) => (
            <article
              key={request.id}
              className="space-y-2 rounded-xl border bg-card p-4"
            >
              <div className="flex flex-wrap justify-between gap-2">
                <Link
                  className="font-semibold text-primary underline"
                  href={"/admin/requests/" + request.id}
                >
                  {request.requestNumber}
                </Link>
                <StatusBadge tone="info">{request.requestStatus}</StatusBadge>
              </div>
              <p>
                {request.customerSnapshot.name} · {request.pickup.cityOrArea}
              </p>
              <p className="text-sm text-muted-foreground">
                Created {request.createdAt.slice(0, 10)} · Payment{" "}
                {request.paymentStatus}
              </p>
            </article>
          ))
        )}
        <Pagination
          page={page}
          totalPages={result.data?.meta.totalPages ?? 0}
          onPage={(nextPage) => {
            setPage(nextPage);
            navigate(filters, nextPage);
          }}
        />
      </ResultState>
    </div>
  );
}

export function AdminRequestDetail({ id }: { id: string }) {
  const load = useCallback(
    (signal: AbortSignal) => getAdminRequest(id, signal),
    [id],
  );
  const result = useResource(load);
  const request = result.data;
  const [action, setAction] = useState<
    "approve" | "reject" | "cancel" | "reassign" | null
  >(null);
  const [operatorId, setOperatorId] = useState("");
  const [reason, setReason] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  async function execute() {
    if (!request || !action || busy) return;
    if ((action === "approve" || action === "reassign") && !operatorId) {
      setError("Choose an active Operator.");
      return;
    }
    if (action === "reject" && !reason.trim()) {
      setError("Enter a rejection reason.");
      return;
    }
    setBusy(true);
    setError("");
    setMessage("");
    try {
      await requestAction(
        id,
        action,
        request.version,
        action === "approve" || action === "reassign"
          ? { operatorId }
          : action === "reject"
            ? { reason: reason.trim() }
            : {},
      );
      setMessage("Request updated.");
      setAction(null);
      setOperatorId("");
      setReason("");
    } catch (failure) {
      setError(
        failure instanceof Error
          ? failure.message
          : "The result could not be confirmed. Check the refreshed request.",
      );
    } finally {
      setBusy(false);
      result.retry();
    }
  }
  const eligible = request
    ? {
        approve: request.requestStatus === "REQUESTED",
        reject: request.requestStatus === "REQUESTED",
        cancel: ["REQUESTED", "APPROVED", "SCHEDULED"].includes(
          request.requestStatus,
        ),
        reassign: ["APPROVED", "SCHEDULED"].includes(request.requestStatus),
      }
    : null;
  return (
    <div className="space-y-5">
      <Link href="/admin/requests" className="text-primary underline">
        Back to requests
      </Link>
      <ResultState {...result}>
        {request && eligible && (
          <>
            <PageHeader
              title={request.requestNumber}
              description={"Created " + request.createdAt.slice(0, 10)}
            />
            <div className="flex gap-2">
              <StatusBadge tone="info">{request.requestStatus}</StatusBadge>
              <StatusBadge>Payment · {request.paymentStatus}</StatusBadge>
            </div>
            <section className="space-y-2 rounded-xl border bg-card p-5">
              <h2 className="text-xl font-semibold">Customer and pickup</h2>
              <p>
                {request.customerSnapshot.name} ·{" "}
                {request.customerSnapshot.phone}
              </p>
              <p>
                {request.pickup.address}, {request.pickup.cityOrArea}
              </p>
              <RequestReferences
                areaId={request.areaId}
                operatorId={request.operatorId}
              />
              <p>
                Preferred · {request.pickup.preferredDate.slice(0, 10)} ·{" "}
                {pickupSlots[request.pickup.preferredSlot]}
              </p>
              {request.schedule && (
                <p>
                  Scheduled · {request.schedule.date.slice(0, 10)} ·{" "}
                  {pickupSlots[request.schedule.slot]}
                </p>
              )}
              {request.pickup.instructions && (
                <p>Instructions · {request.pickup.instructions}</p>
              )}
              {request.rejectionReason && (
                <p>Rejection reason · {request.rejectionReason}</p>
              )}
            </section>
            <section className="space-y-3 rounded-xl border bg-card p-5">
              <h2 className="text-xl font-semibold">Materials and estimate</h2>
              {request.categories.map((c) => (
                <div key={c.categoryId} className="border-b pb-2">
                  <p className="font-medium">{c.categoryName}</p>
                  <p>
                    {c.estimatedKg} kg · BDT {c.unitPricePerKg} / kg
                  </p>
                  {c.description && <p className="text-sm">{c.description}</p>}
                </div>
              ))}
              <p className="font-semibold">
                Estimated fee · BDT {request.estimatedFee}
              </p>
            </section>
            <RecyclingSummaryList
              records={request.recyclingRecords}
              categories={request.categories}
            />
            <section className="space-y-3 rounded-xl border bg-card p-5">
              <h2 className="text-xl font-semibold">Status history</h2>
              {request.statusHistory.map((entry, i) => (
                <p key={i} className="text-sm">
                  {entry.status} ·{" "}
                  {new Date(entry.at).toLocaleString("en-GB", {
                    timeZone: "Asia/Dhaka",
                  })}
                </p>
              ))}
            </section>
            {message && (
              <p role="status" className="text-success">
                {message}
              </p>
            )}
            {error && (
              <p role="alert" className="text-destructive">
                {error}
              </p>
            )}
            <div className="flex flex-wrap gap-2">
              {(["approve", "reject", "cancel", "reassign"] as const).map(
                (a) => (
                  <Button
                    key={a}
                    variant="outline"
                    disabled={busy || !eligible[a]}
                    onClick={() => {
                      setAction(a);
                      setError("");
                      setMessage("");
                      setOperatorId("");
                      setReason("");
                    }}
                  >
                    {a[0].toUpperCase() + a.slice(1)}
                  </Button>
                ),
              )}
            </div>
            {action && (
              <section className="space-y-3 rounded-xl border bg-card p-5">
                <h2 className="text-lg font-semibold">Confirm {action}</h2>
                {(action === "approve" || action === "reassign") && (
                  <OperatorPicker value={operatorId} onChange={setOperatorId} />
                )}
                {action === "reject" && (
                  <div className="space-y-2">
                    <Label htmlFor="reject-reason">Rejection reason</Label>
                    <Textarea
                      id="reject-reason"
                      value={reason}
                      onChange={(e) => setReason(e.target.value)}
                    />
                  </div>
                )}
                {action === "cancel" && (
                  <p>Cancel this request before collection begins.</p>
                )}
                <div className="flex flex-wrap gap-2">
                  <ConfirmAction
                    label={"Confirm " + action}
                    description="This updates the stored request and its current assignment or status."
                    disabled={
                      busy ||
                      ((action === "approve" || action === "reassign") &&
                        !operatorId) ||
                      (action === "reject" && !reason.trim())
                    }
                    onConfirm={() => void execute()}
                  />
                  <Button
                    variant="ghost"
                    disabled={busy}
                    onClick={() => setAction(null)}
                  >
                    Close
                  </Button>
                </div>
              </section>
            )}
          </>
        )}
      </ResultState>
    </div>
  );
}

function RequestReferences({
  areaId,
  operatorId,
}: {
  areaId: string;
  operatorId?: string | null;
}) {
  const load = useCallback(
    async (signal: AbortSignal) => {
      const [area, operator] = await Promise.all([
        getMasterDetail("areas", areaId, signal).catch(() => null),
        operatorId
          ? getOperator(operatorId, signal).catch(() => null)
          : Promise.resolve(null),
      ]);
      return { area, operator };
    },
    [areaId, operatorId],
  );
  const result = useResource(load);
  return (
    <>
      <p>Area · {result.data?.area?.name ?? areaId}</p>
      <p>
        Operator ·{" "}
        {operatorId
          ? (result.data?.operator?.phone ?? operatorId)
          : "Unassigned"}
      </p>
    </>
  );
}
