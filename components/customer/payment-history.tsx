"use client";

import Link from "next/link";
import { useState } from "react";
import { useSearchParams } from "next/navigation";
import { getPayments, initiatePayment } from "@/lib/api/phase7";
import {
  formatDhakaDate,
  formatPaymentMethod,
  getPaymentRequestReference,
} from "@/lib/customer-payments";
import { useResource } from "@/components/shared/use-resource";
import { PageHeader } from "@/components/shared/page-header";
import { LoadingState } from "@/components/shared/loading-state";
import { EmptyState } from "@/components/shared/empty-state";
import { Button } from "@/components/ui/button";
import { StatusBadge } from "@/components/shared/status-badge";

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
      setRetryError(
        reason instanceof Error
          ? reason.message
          : "Payment retry could not be started.",
      );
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
      {retryError && (
        <p role="alert" className="text-sm text-destructive">
          {retryError}
        </p>
      )}
      {loading ? (
        <LoadingState label="Loading payment status" />
      ) : error ? (
        <div role="alert" className="space-y-2">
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
        <div className="space-y-3">
          {data.data.map((payment) => {
            const ref = getPaymentRequestReference(payment);
            const requestDate = formatDhakaDate(ref.requestDate);
            const paymentDate = formatDhakaDate(
              payment.verifiedAt ?? payment.createdAt,
            );
            const canRetry =
              ["FAILED", "CANCELLED"].includes(payment.status) &&
              Boolean(ref.requestId);

            return (
              <article
                key={payment.id}
                className="space-y-3 rounded-xl border bg-card p-4"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <h2 className="font-semibold">{payment.transactionId}</h2>
                    <p className="text-sm text-muted-foreground">
                      Request {ref.requestNumber ?? "Unavailable"}
                      {requestDate ? ` · Requested ${requestDate}` : ""}
                    </p>
                  </div>
                  <StatusBadge
                    tone={
                      payment.status === "PAID"
                        ? "success"
                        : payment.status === "FAILED"
                          ? "destructive"
                          : "neutral"
                    }
                  >
                    {payment.status}
                  </StatusBadge>
                </div>

                <div className="grid gap-1 text-sm sm:grid-cols-3">
                  <p>
                    Amount:{" "}
                    <strong>
                      {payment.currency} {payment.amount}
                    </strong>
                  </p>
                  <p>Method: {formatPaymentMethod(payment.method)}</p>
                  <p>Payment date: {paymentDate ?? "Pending"}</p>
                </div>

                <div className="flex flex-wrap items-center gap-3">
                  {canRetry && ref.requestId && (
                    <Button
                      variant="outline"
                      onClick={() => void retryPayment(ref.requestId!)}
                    >
                      Retry payment
                    </Button>
                  )}
                  {ref.requestHref ? (
                    <Link
                      className="text-sm font-medium text-primary underline underline-offset-4"
                      href={ref.requestHref}
                    >
                      View request
                    </Link>
                  ) : (
                    <span className="text-sm text-muted-foreground">
                      Request reference unavailable
                    </span>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
