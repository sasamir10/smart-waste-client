"use client";

import Link from "next/link";
import { getAllRequests } from "@/lib/api/customer";
import { useResource } from "@/components/shared/use-resource";
import { PageHeader } from "@/components/shared/page-header";
import { LoadingState } from "@/components/shared/loading-state";
import { EmptyState } from "@/components/shared/empty-state";
import { Button } from "@/components/ui/button";
import { StatusBadge } from "@/components/shared/status-badge";

export function PaymentHistory() {
  const { data, error, loading, retry } = useResource(getAllRequests);
  const relevant = data?.filter(
    (r) => r.finalFee != null || r.paymentStatus !== "UNPAID",
  );
  return (
    <div className="space-y-5">
      <PageHeader
        title="Payment history"
        description="Payment status recorded on your collection requests."
      />
      <p className="rounded-lg border bg-card p-3 text-sm text-muted-foreground">
        Transaction details will appear when payment history is available.
      </p>
      {loading ? (
        <LoadingState label="Loading payment status" />
      ) : error ? (
        <div role="alert">
          <p>{error}</p>
          <Button variant="outline" onClick={retry}>
            Try again
          </Button>
        </div>
      ) : !relevant?.length ? (
        <EmptyState
          title="No payment activity"
          description="Requests with a final fee will appear here."
        />
      ) : (
        relevant.map((request) => (
          <article
            key={request.id}
            className="space-y-2 rounded-xl border bg-card p-4"
          >
            <div className="flex flex-wrap justify-between gap-3">
              <h2 className="font-semibold">{request.requestNumber}</h2>
              <StatusBadge
                tone={request.paymentStatus === "PAID" ? "success" : "neutral"}
              >
                {request.paymentStatus}
              </StatusBadge>
            </div>
            <p className="text-sm">
              Final fee ·{" "}
              {request.finalFee ? "BDT " + request.finalFee : "Not available"}
            </p>
            <Link
              className="text-sm font-medium text-primary underline"
              href={"/dashboard/requests/" + request.id}
            >
              View request
            </Link>
          </article>
        ))
      )}
    </div>
  );
}
