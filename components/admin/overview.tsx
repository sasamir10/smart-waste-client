"use client";

import Link from "next/link";
import { Suspense } from "react";
import { LoadingState } from "@/components/shared/loading-state";
import { AdminAnalytics } from "./analytics";
import { getOverview } from "@/lib/api/admin";
import { useResource } from "@/components/shared/use-resource";
import { PageHeader } from "@/components/shared/page-header";
import { EmptyState } from "@/components/shared/empty-state";
import { StatusBadge } from "@/components/shared/status-badge";
import { ResultState } from "./common";

export function AdminOverview() {
  const result = useResource(getOverview);
  const data = result.data;
  return (
    <div className="space-y-6">
      <PageHeader
        title="Admin dashboard"
        description="Current platform activity and collection management."
      />
      <ResultState {...result}>
        {data && (
          <>
            <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
              {[
                ["Total requests", data.totalRequests],
                ["Awaiting review", data.requestStatuses.REQUESTED],
                ["Approved", data.requestStatuses.APPROVED],
                ["Rejected", data.requestStatuses.REJECTED],
                ["Active Operators", data.activeOperators],
                ["Waste categories", data.categories],
                ["Collection areas", data.areas],
                ["Recycling centers", data.centers],
                ["Scheduled pickups", data.requestStatuses.SCHEDULED],
                ["Completed requests", data.requestStatuses.COMPLETED],
              ].map(([label, value]) => (
                <article
                  key={label}
                  className="rounded-xl border bg-card p-5 shadow-card"
                >
                  <p className="text-sm text-muted-foreground">{label}</p>
                  <p className="mt-2 text-3xl font-semibold">{value ?? 0}</p>
                </article>
              ))}
            </div>
            <section className="space-y-3">
              <div className="flex justify-between gap-3">
                <h2 className="text-xl font-semibold">Recent requests</h2>
                <Link href="/admin/requests" className="text-primary underline">
                  View all
                </Link>
              </div>
              {!data.recent.length ? (
                <EmptyState title="No collection requests yet" />
              ) : (
                data.recent.map((request) => (
                  <article
                    key={request.id}
                    className="flex flex-wrap items-center justify-between gap-3 rounded-xl border bg-card p-4"
                  >
                    <div>
                      <Link
                        className="font-semibold text-primary underline"
                        href={"/admin/requests/" + request.id}
                      >
                        {request.requestNumber}
                      </Link>
                      <p className="text-sm text-muted-foreground">
                        {request.customerSnapshot.name} ·{" "}
                        {request.createdAt.slice(0, 10)}
                      </p>
                    </div>
                    <StatusBadge tone="info">
                      {request.requestStatus}
                    </StatusBadge>
                  </article>
                ))
              )}
            </section>
          </>
        )}
      </ResultState>
      <Suspense
        fallback={<LoadingState label="Loading reporting" variant="cards" />}
      >
        <AdminAnalytics />
      </Suspense>
    </div>
  );
}
