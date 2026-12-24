"use client";

import Link from "next/link";
import { getOperatorDashboard, type OperatorRequest } from "@/lib/api/operator";
import { pickupSlots } from "@/lib/pickup-draft";
import { useResource } from "@/components/shared/use-resource";
import { PageHeader } from "@/components/shared/page-header";
import { EmptyState } from "@/components/shared/empty-state";
import { StatusBadge } from "@/components/shared/status-badge";
import { Button } from "@/components/ui/button";
import { ResultState } from "@/components/admin/common";

export function OperatorCard({ request }: { request: OperatorRequest }) {
  const date = request.schedule?.date ?? request.pickup.preferredDate;
  const slot = request.schedule?.slot ?? request.pickup.preferredSlot;
  return (
    <article className="space-y-3 rounded-xl border bg-card p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="font-semibold">{request.requestNumber}</h3>
        <StatusBadge tone="info">
          {request.requestStatus.replaceAll("_", " ")}
        </StatusBadge>
      </div>
      <p className="text-sm">
        {request.customerSnapshot?.name ?? "Customer"} ·{" "}
        {request.pickup.cityOrArea}
      </p>
      <p className="text-sm text-muted-foreground">
        {request.schedule ? "Scheduled" : "Preferred"} · {date.slice(0, 10)} ·{" "}
        {pickupSlots[slot]}
      </p>
      <Button
        variant="outline"
        render={<Link href={"/operator/requests/" + request.id} />}
      >
        View request
      </Button>
    </article>
  );
}

export function OperatorDashboard() {
  const result = useResource(getOperatorDashboard);
  const data = result.data;
  return (
    <div className="space-y-6">
      <PageHeader
        title="Operator dashboard"
        description="Your assigned collection work."
      />
      <Button variant="outline" render={<Link href="/operator/requests" />}>
        All assigned requests
      </Button>
      <ResultState {...result}>
        {data && (
          <>
            <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
              {[
                ["Total assigned", data.total],
                ["Awaiting schedule", data.approved],
                ["Scheduled", data.scheduled],
                ["Awaiting payment", data.waiting],
                ["Completed", data.completed],
              ].map(([label, value]) => (
                <article key={label} className="rounded-xl border bg-card p-5">
                  <p className="text-sm text-muted-foreground">{label}</p>
                  <p className="mt-2 text-3xl font-semibold">{value}</p>
                </article>
              ))}
            </div>
            <section className="space-y-3">
              <h2 className="text-xl font-semibold">Recent assignments</h2>
              {!data.recent.length ? (
                <EmptyState title="No assigned requests" />
              ) : (
                data.recent.map((request) => (
                  <OperatorCard key={request.id} request={request} />
                ))
              )}
            </section>
          </>
        )}
      </ResultState>
    </div>
  );
}
