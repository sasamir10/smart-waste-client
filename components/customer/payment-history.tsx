"use client";

import Link from "next/link";
import { getPayments } from "@/lib/api/phase7";
import { useResource } from "@/components/shared/use-resource";
import { PageHeader } from "@/components/shared/page-header";
import { LoadingState } from "@/components/shared/loading-state";
import { EmptyState } from "@/components/shared/empty-state";
import { Button } from "@/components/ui/button";
import { StatusBadge } from "@/components/shared/status-badge";
import { initiatePayment } from "@/lib/api/phase7";
import { useSearchParams } from "next/navigation";
import { useState } from "react";

export function PaymentHistory() {
  const { data, error, loading, retry } = useResource(getPayments);
  const searchParams = useSearchParams();
  const paymentResult = searchParams.get("status");
  const [retryError, setRetryError] = useState("");
  async function retryPayment(requestId: string) {
    setRetryError("");
    try {
      const session = await initiatePayment(requestId);
      window.location.assign(session.redirectUrl);
    } catch (reason) {
      setRetryError(reason instanceof Error ? reason.message : "Payment retry could not be started.");
    }
  }
  return (
    <div className="space-y-5">
      <PageHeader
        title="Payment history"
        description="Payment status recorded on your collection requests."
      />
      {paymentResult && (
        <p role="status" className="rounded-lg border bg-card p-3 text-sm">
          {paymentResult === "success"
            ? "Checkout result received. Verify the persisted payment status below."
            : paymentResult === "failed"
              ? "Payment failed. Retry remains available only while the request is eligible."
              : "Payment was cancelled. You may retry if the request is eligible."}
        </p>
      )}
      {retryError && <p role="alert" className="text-destructive">{retryError}</p>}
      {loading ? (
        <LoadingState label="Loading payment status" />
      ) : error ? (
        <div role="alert">
          <p>{error}</p>
          <Button variant="outline" onClick={retry}>
            Try again
          </Button>
        </div>
      ) : !data?.data?.length ? (
        <EmptyState
          title="No payment activity"
          description="Requests with a final fee will appear here."
        />
      ) : (
        data.data.map((request) => (
          <article
            key={request.id}
            className="space-y-2 rounded-xl border bg-card p-4"
          >
            <div className="flex flex-wrap justify-between gap-3">
              <h2 className="font-semibold">{request.transactionId}</h2>
              <StatusBadge
                tone={request.status === "PAID" ? "success" : "neutral"}
              >
                {request.status}
              </StatusBadge>
            </div>
            <p className="text-sm">
              Final fee ·{" "}
              {request.currency} {request.amount}
            </p>
            {["FAILED", "CANCELLED"].includes(request.status) && typeof request.requestId === "object" && (
              <Button variant="outline" onClick={() => void retryPayment(request.requestId && typeof request.requestId === "object" ? request.requestId.id : "")}>
                Retry payment
              </Button>
            )}
            <Link
              className="text-sm font-medium text-primary underline"
              href="/dashboard/payments"
            >
              View request
            </Link>
          </article>
        ))
      )}
    </div>
  );
}
