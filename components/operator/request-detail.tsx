"use client";

import { useCallback, useRef, useState } from "react";
import Link from "next/link";
import {
  confirmSchedule,
  getOperatorRequest,
  recordCollection,
  type OperatorRequest,
} from "@/lib/api/operator";
import {
  collectionInstant,
  dhakaDateTime,
  validActualWeights,
} from "@/lib/operator-collection";
import {
  dhakaDate,
  pickupSlots,
  validPickupDate,
  type PickupSlot,
} from "@/lib/pickup-draft";
import { useResource } from "@/components/shared/use-resource";
import { PageHeader } from "@/components/shared/page-header";
import { StatusBadge } from "@/components/shared/status-badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { ConfirmAction, ResultState } from "@/components/admin/common";
import { ImageUpload } from "@/components/shared/image-upload";

export function OperatorRequestDetail({ id }: { id: string }) {
  const load = useCallback(
    (signal: AbortSignal) => getOperatorRequest(id, signal),
    [id],
  );
  const result = useResource(load);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const inFlight = useRef(false);
  async function run(operation: () => Promise<unknown>, success: string) {
    if (inFlight.current) return;
    inFlight.current = true;
    setBusy(true);
    setError("");
    setMessage("");
    try {
      await operation();
      setMessage(success);
    } catch (reason) {
      setError(
        (reason instanceof Error
          ? reason.message
          : "The result could not be confirmed.") +
          " The request is being refreshed before another action.",
      );
    } finally {
      inFlight.current = false;
      setBusy(false);
      result.retry();
    }
  }
  const request = result.data;
  return (
    <div className="space-y-5">
      <Link href="/operator/requests" className="text-primary underline">
        Back to assigned requests
      </Link>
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
      <ResultState {...result}>
        {request && (
          <>
            <PageHeader
              title={request.requestNumber}
              description="Assigned collection details"
            />
            <StatusBadge tone="info">
              {request.requestStatus.replaceAll("_", " ")}
            </StatusBadge>
            {["SCHEDULED", "COLLECTED"].includes(request.requestStatus) && (
              <section className="rounded-xl border bg-card p-5">
                <h2 className="mb-3 text-xl font-semibold">Collection proof</h2>
                <ImageUpload purpose="COLLECTION_PROOF" recordId={request.id} label="Upload proof image" onUploaded={() => result.retry()} />
              </section>
            )}
            <section className="space-y-2 rounded-xl border bg-card p-5">
              <h2 className="text-xl font-semibold">Pickup details</h2>
              {request.customerSnapshot && (
                <p>
                  {request.customerSnapshot.name} ·{" "}
                  {request.customerSnapshot.phone}
                </p>
              )}
              <p>
                {request.pickup.address}, {request.pickup.cityOrArea}
              </p>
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
            </section>
            <section className="space-y-3 rounded-xl border bg-card p-5">
              <h2 className="text-xl font-semibold">Materials</h2>
              {request.categories.map((c) => (
                <div key={c.categoryId} className="border-b pb-2">
                  <p className="font-medium">{c.categoryName}</p>
                  <p className="text-sm">
                    Requested {c.estimatedKg} kg · BDT {c.unitPricePerKg} / kg
                  </p>
                  {c.actualKg != null && (
                    <p className="text-sm">Collected {c.actualKg} kg</p>
                  )}
                  {c.description && (
                    <p className="text-sm text-muted-foreground">
                      {c.description}
                    </p>
                  )}
                </div>
              ))}
              <p>Estimated fee · BDT {request.estimatedFee}</p>
            </section>
            {request.requestStatus === "APPROVED" && (
              <ScheduleForm
                key={request.id + ":" + request.version}
                request={request}
                busy={busy}
                onSubmit={(date, slot) =>
                  void run(
                    () => confirmSchedule(id, request.version, date, slot),
                    "Schedule confirmed.",
                  )
                }
              />
            )}
            {request.requestStatus === "SCHEDULED" && (
              <CollectionForm
                key={request.id + ":" + request.version}
                request={request}
                busy={busy}
                onSubmit={(input) =>
                  void run(
                    () => recordCollection(id, request.version, input),
                    "Collection recorded.",
                  )
                }
              />
            )}
            {(request.finalFee != null || request.collectionDate) && (
              <section className="space-y-2 rounded-xl border bg-card p-5">
                <h2 className="text-xl font-semibold">Collection summary</h2>
                {request.collectionDate && (
                  <p>
                    Collected ·{" "}
                    {new Date(request.collectionDate).toLocaleString("en-GB", {
                      timeZone: "Asia/Dhaka",
                    })}
                  </p>
                )}
                {request.collectionNotes && (
                  <p className="whitespace-pre-wrap">
                    Notes · {request.collectionNotes}
                  </p>
                )}
                {request.proofImage && (
                  <p className="break-all">
                    Proof reference · {request.proofImage.publicId}
                  </p>
                )}
                {request.finalFee != null && (
                  <p className="font-semibold">
                    Final fee · BDT {request.finalFee}
                  </p>
                )}
                <p>Payment status · {request.paymentStatus}</p>
              </section>
            )}
            <section className="space-y-2 rounded-xl border bg-card p-5">
              <h2 className="text-xl font-semibold">Status history</h2>
              {request.statusHistory.map((event, i) => (
                <p key={i} className="text-sm">
                  {event.status} ·{" "}
                  {new Date(event.at).toLocaleString("en-GB", {
                    timeZone: "Asia/Dhaka",
                  })}
                </p>
              ))}
            </section>
          </>
        )}
      </ResultState>
    </div>
  );
}

function ScheduleForm({
  request,
  busy,
  onSubmit,
}: {
  request: OperatorRequest;
  busy: boolean;
  onSubmit: (date: string, slot: PickupSlot) => void;
}) {
  const [date, setDate] = useState(request.pickup.preferredDate.slice(0, 10));
  const [slot, setSlot] = useState<PickupSlot>(request.pickup.preferredSlot);
  const [error, setError] = useState("");
  function submit() {
    if (!validPickupDate(date, new Date())) {
      setError("Choose today or a later date in Asia/Dhaka.");
      return;
    }
    setError("");
    onSubmit(date, slot);
  }
  return (
    <section className="space-y-4 rounded-xl border bg-card p-5">
      <h2 className="text-xl font-semibold">Confirm schedule</h2>
      <div className="space-y-2">
        <Label htmlFor="schedule-date">Collection date (Asia/Dhaka)</Label>
        <Input
          id="schedule-date"
          type="date"
          min={dhakaDate(new Date())}
          value={date}
          onChange={(e) => setDate(e.target.value)}
        />
      </div>
      <div className="space-y-2">
        <Label htmlFor="schedule-slot">Pickup slot</Label>
        <select
          id="schedule-slot"
          className="h-9 w-full rounded-lg border bg-background px-3"
          value={slot}
          onChange={(e) => setSlot(e.target.value as PickupSlot)}
        >
          {Object.entries(pickupSlots).map(([key, value]) => (
            <option key={key} value={key}>
              {key} {value}
            </option>
          ))}
        </select>
      </div>
      {error && (
        <p role="alert" className="text-destructive">
          {error}
        </p>
      )}
      <ConfirmAction
        label="Confirm schedule"
        description={
          "Confirm " + date + " · " + pickupSlots[slot] + " in Asia/Dhaka."
        }
        disabled={busy}
        onConfirm={submit}
      />
    </section>
  );
}

type CollectionPayload = Parameters<typeof recordCollection>[2];
function CollectionForm({
  request,
  busy,
  onSubmit,
}: {
  request: OperatorRequest;
  busy: boolean;
  onSubmit: (input: CollectionPayload) => void;
}) {
  const [weights, setWeights] = useState<Record<string, string>>({});
  const [date, setDate] = useState(() => dhakaDateTime(new Date()));
  const [notes, setNotes] = useState("");
  const [proofId, setProofId] = useState("");
  const [proofUrl, setProofUrl] = useState("");
  const [error, setError] = useState("");
  function submit() {
    const values = request.categories.map((c) => weights[c.categoryId] ?? "");
    const instant = collectionInstant(date);
    if (!validActualWeights(values)) {
      setError(
        "Enter three-decimal, non-negative weights with a positive total.",
      );
      return;
    }
    if (!instant) {
      setError("Enter a valid collection date and time in Asia/Dhaka.");
      return;
    }
    if (notes.trim().length > 1000) {
      setError("Notes must be at most 1,000 characters.");
      return;
    }
    if (Boolean(proofId.trim()) !== Boolean(proofUrl.trim())) {
      setError("Provide both proof reference fields or leave both empty.");
      return;
    }
    if (proofUrl.trim()) {
      try {
        if (new URL(proofUrl.trim()).protocol !== "https:") throw new Error();
      } catch {
        setError("Enter a valid HTTPS proof URL.");
        return;
      }
    }
    setError("");
    onSubmit({
      categories: request.categories.map((c) => ({
        categoryId: c.categoryId,
        actualKg: weights[c.categoryId],
      })),
      collectionDate: instant,
      ...(notes.trim() ? { collectionNotes: notes.trim() } : {}),
      ...(proofId.trim()
        ? { proofImage: { publicId: proofId.trim(), url: proofUrl.trim() } }
        : {}),
    });
  }
  return (
    <section className="space-y-4 rounded-xl border bg-card p-5">
      <h2 className="text-xl font-semibold">Record actual collection</h2>
      {request.categories.map((c) => (
        <div key={c.categoryId} className="space-y-2">
          <Label htmlFor={"actual-" + c.categoryId}>
            {c.categoryName} · requested {c.estimatedKg} kg
          </Label>
          <Input
            id={"actual-" + c.categoryId}
            inputMode="decimal"
            placeholder="0.000 kg"
            value={weights[c.categoryId] ?? ""}
            onChange={(e) =>
              setWeights({ ...weights, [c.categoryId]: e.target.value })
            }
          />
        </div>
      ))}
      <div className="space-y-2">
        <Label htmlFor="actual-date">Actual collection time (Asia/Dhaka)</Label>
        <Input
          id="actual-date"
          type="datetime-local"
          value={date}
          onChange={(e) => setDate(e.target.value)}
        />
      </div>
      <div className="space-y-2">
        <Label htmlFor="collection-notes">Collection notes (optional)</Label>
        <Textarea
          id="collection-notes"
          maxLength={1000}
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
        />
      </div>
      <details>
        <summary className="cursor-pointer text-sm">
          Existing proof reference (optional)
        </summary>
        <div className="mt-3 space-y-2">
          <Label htmlFor="proof-id">Image public ID</Label>
          <Input
            id="proof-id"
            value={proofId}
            onChange={(e) => setProofId(e.target.value)}
          />
          <Label htmlFor="proof-url">Image URL</Label>
          <Input
            id="proof-url"
            type="url"
            value={proofUrl}
            onChange={(e) => setProofUrl(e.target.value)}
          />
        </div>
      </details>
      <p className="text-sm text-muted-foreground">
        The server calculates the final fee using saved prices. Recording moves
        the request to awaiting payment.
      </p>
      {error && (
        <p role="alert" className="text-destructive">
          {error}
        </p>
      )}
      <ConfirmAction
        label="Record collection"
        description="Confirm the actual weights and collection time. The final fee will be calculated by the server."
        disabled={busy}
        onConfirm={submit}
      />
    </section>
  );
}
