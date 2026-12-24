"use client";

import Link from "next/link";
import { getAllRequests } from "@/lib/api/customer";
import { summarizeRequests } from "@/lib/customer-summary";
import { useResource } from "@/components/shared/use-resource";
import { PageHeader } from "@/components/shared/page-header";
import { LoadingState } from "@/components/shared/loading-state";
import { EmptyState } from "@/components/shared/empty-state";
import { Button } from "@/components/ui/button";
import { RequestCard } from "./request-list";

export function CustomerDashboard() {
  const { data, error, loading, retry } = useResource(getAllRequests);
  const summary = data ? summarizeRequests(data) : null;
  return (
    <div className="space-y-6">
      <PageHeader
        title="Customer dashboard"
        description="Your collection activity and recent requests."
      />
      <div className="flex flex-wrap gap-3">
        <Button render={<Link href="/dashboard/request-pickup" />}>
          Request pickup
        </Button>
        <Button variant="outline" render={<Link href="/dashboard/requests" />}>
          All requests
        </Button>
      </div>
      {loading ? (
        <LoadingState label="Loading dashboard" />
      ) : error ? (
        <div role="alert">
          <p>{error}</p>
          <Button variant="outline" onClick={retry}>
            Try again
          </Button>
        </div>
      ) : (
        summary && (
          <>
            <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
              {[
                ["Total requests", String(summary.total)],
                ["Pending requests", String(summary.pending)],
                ["Scheduled requests", String(summary.scheduled)],
                ["Completed requests", String(summary.completed)],
                ["Collected weight", summary.collectedKg + " kg"],
                ["Amount paid", "BDT " + summary.paidAmount],
              ].map(([label, value]) => (
                <div
                  key={label}
                  className="rounded-xl border bg-card p-5 shadow-card"
                >
                  <p className="text-sm text-muted-foreground">{label}</p>
                  <p className="mt-2 text-2xl font-semibold">{value}</p>
                </div>
              ))}
            </div>
            <section className="space-y-3">
              <h2 className="text-xl font-semibold">Recent requests</h2>
              {!data?.length ? (
                <EmptyState
                  title="Your first pickup starts here"
                  description="Create a request to see its progress on this dashboard."
                />
              ) : (
                data
                  .slice(0, 5)
                  .map((request) => (
                    <RequestCard key={request.id} request={request} />
                  ))
              )}
            </section>
          </>
        )
      )}
    </div>
  );
}
