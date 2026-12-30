"use client";

import { useCallback, useState } from "react";
import { cancelRequest, getRequest } from "@/lib/api/customer";
import { canCancel } from "@/lib/customer-summary";
import { pickupSlots } from "@/lib/pickup-draft";
import { useResource } from "@/components/shared/use-resource";
import { PageHeader } from "@/components/shared/page-header";
import { LoadingState } from "@/components/shared/loading-state";
import { StatusBadge } from "@/components/shared/status-badge";
import { Button, ButtonLink } from "@/components/ui/button";
import {
  AlertDialog,
  AlertDialogTrigger,
  AlertDialogContent,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogCancel,
  AlertDialogAction,
} from "@/components/ui/alert-dialog";
import { initiatePayment } from "@/lib/api/phase7";
import { ImageUpload } from "@/components/shared/image-upload";
import { RecyclingSummaryList } from "@/components/shared/recycling-summary-list";

export function RequestDetail({ id }: { id: string }) {
  const load = useCallback(
    (signal: AbortSignal) => getRequest(id, signal),
    [id],
  );
  const { data: request, error, loading, retry } = useResource(load);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  async function cancel() {
    if (!request || busy) return;
    setBusy(true);
    setMessage("");
    try {
      await cancelRequest(request.id, request.version);
      setMessage("Request cancelled.");
    } catch (reason) {
      setMessage(
        reason instanceof Error
          ? reason.message
          : "Cancellation could not be confirmed.",
      );
    } finally {
      setBusy(false);
      retry();
    }
  }
  async function pay() {
    if (!request || busy) return;
    setBusy(true);
    setMessage("");
    try {
      const session = await initiatePayment(request.id);
      window.location.assign(session.redirectUrl);
    } catch (reason) {
      setMessage(reason instanceof Error ? reason.message : "Payment could not be started.");
      setBusy(false);
    }
  }
  if (loading) return <LoadingState label="Loading request" />;
  if (error || !request)
    return (
      <div role="alert">
        <p>{error ?? "Request unavailable."}</p>
        <Button variant="outline" onClick={retry}>
          Try again
        </Button>
      </div>
    );
  return (
    <div className="space-y-6">
      <PageHeader
        title={request.requestNumber}
        description={"Created " + request.createdAt.slice(0, 10)}
      />
      <div className="flex flex-wrap gap-2">
        <StatusBadge tone="info">
          {request.requestStatus.replaceAll("_", " ")}
        </StatusBadge>
        <StatusBadge>Payment · {request.paymentStatus}</StatusBadge>
      </div>
      {message && (
        <p role="status" className="rounded-lg border bg-card p-3">
          {message}
        </p>
      )}
      <section className="space-y-3 rounded-xl border bg-card p-5">
        <h2 className="text-xl font-semibold">Pickup information</h2>
        <p>
          {request.pickup.address}, {request.pickup.cityOrArea}
        </p>
        <p>
          Preferred · {request.pickup.preferredDate.slice(0, 10)} ·{" "}
          {pickupSlots[request.pickup.preferredSlot]}
        </p>
        {request.schedule && (
          <p>
            Confirmed · {request.schedule.date.slice(0, 10)} ·{" "}
            {pickupSlots[request.schedule.slot]}
          </p>
        )}
        {request.pickup.instructions && (
          <p>Instructions · {request.pickup.instructions}</p>
        )}
        {request.operatorId && (
          <p className="text-sm text-muted-foreground">
            An Operator is assigned.
          </p>
        )}
        {request.collectionNotes && (
          <p>Collection notes · {request.collectionNotes}</p>
        )}
        {request.rejectionReason && (
          <p>Rejection reason · {request.rejectionReason}</p>
        )}
      </section>
      <section className="space-y-3 rounded-xl border bg-card p-5">
        <h2 className="text-xl font-semibold">Materials and fees</h2>
        {request.categories.map((c) => (
          <div key={c.categoryId} className="border-b pb-3">
            <h3 className="font-medium">{c.categoryName}</h3>
            <p className="text-sm text-muted-foreground">
              Estimated {c.estimatedKg} kg · Saved price BDT {c.unitPricePerKg}{" "}
              / kg
            </p>
            {c.actualKg != null && (
              <p className="text-sm">Actual {c.actualKg} kg</p>
            )}
            {c.description && <p className="text-sm">{c.description}</p>}
          </div>
        ))}
        <p>Estimated fee · BDT {request.estimatedFee}</p>
        <p className="font-semibold">
          Final fee ·{" "}
          {request.finalFee ? "BDT " + request.finalFee : "Awaiting collection"}
        </p>
      </section>
      <section className="space-y-3 rounded-xl border bg-card p-5">
        <h2 className="text-xl font-semibold">Waste/request image</h2>
        <ImageUpload purpose="REQUEST_IMAGE" recordId={request.id} label="Upload request image" onUploaded={() => retry()} />
      </section>
      <RecyclingSummaryList
        records={request.recyclingRecords}
        categories={request.categories}
      />
      <section className="space-y-3 rounded-xl border bg-card p-5">
        <h2 className="text-xl font-semibold">Status timeline</h2>
        <ol className="space-y-3 border-l pl-4">
          {request.statusHistory.map((event, index) => (
            <li key={index}>
              <p className="font-medium">{event.status.replaceAll("_", " ")}</p>
              <time
                dateTime={event.at}
                className="text-sm text-muted-foreground"
              >
                {new Date(event.at).toLocaleString("en-GB", {
                  timeZone: "Asia/Dhaka",
                })}
              </time>
            </li>
          ))}
        </ol>
      </section>
      <div className="flex flex-wrap gap-3">
        <ButtonLink variant="outline" href="/dashboard/requests">
          Back to requests
        </ButtonLink>
        {request.requestStatus === "AWAITING_PAYMENT" && request.paymentStatus !== "PAID" && (
          <Button disabled={busy} onClick={() => void pay()}>
            {busy ? "Opening checkout..." : "Pay final fee"}
          </Button>
        )}
        {canCancel(request.requestStatus) && (
          <AlertDialog>
            <AlertDialogTrigger
              render={<Button variant="destructive" disabled={busy} />}
            >
              Cancel request
            </AlertDialogTrigger>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>Cancel this request?</AlertDialogTitle>
                <AlertDialogDescription>
                  This cancels the pickup request while it is still eligible.
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel>Keep request</AlertDialogCancel>
                <AlertDialogAction variant="destructive" onClick={cancel}>
                  Confirm cancellation
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        )}
      </div>
    </div>
  );
}
