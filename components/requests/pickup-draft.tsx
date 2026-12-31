"use client";

import Link from "next/link";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { useCategoryPage } from "@/components/catalog/use-category-page";
import { EmptyState } from "@/components/shared/empty-state";
import { LoadingState } from "@/components/shared/loading-state";
import { PageHeader } from "@/components/shared/page-header";
import { Alert } from "@/components/ui/alert";
import { Button, ButtonLink } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { ApiError } from "@/lib/api/client";
import {
  createRequest,
  getAreas,
  type Area,
  type CollectionRequest,
  type PickupImageReference,
} from "@/lib/api/customer";
import { ImageUpload } from "@/components/shared/image-upload";
import type { Category } from "@/lib/api/categories";
import {
  pendingSubmission,
  serverSubmissionSnapshot,
  setPendingSubmission,
  subscribeToSubmissionGuard,
} from "@/lib/submission-guard";
import {
  dhakaDate,
  pickupSlots,
  previewEstimate,
  validPickupDate,
  type PickupSlot,
} from "@/lib/pickup-draft";

type Selection = {
  category: Category;
  kg: string;
  description: string;
  image?: PickupImageReference;
};

export function PickupDraft() {
  const [page, setPage] = useState(1);
  const { data, error, loading, retry } = useCategoryPage(page, "");
  const [areas, setAreas] = useState<Area[] | null>(null);
  const [areaError, setAreaError] = useState("");
  const [areaRevision, setAreaRevision] = useState(0);
  const [selected, setSelected] = useState<Record<string, Selection>>({});
  const [address, setAddress] = useState("");
  const [areaId, setAreaId] = useState("");
  const [date, setDate] = useState("");
  const [slot, setSlot] = useState<PickupSlot>("MORNING");
  const [instructions, setInstructions] = useState("");
  const [errors, setErrors] = useState<string[]>([]);
  const [review, setReview] = useState(false);
  const [busy, setBusy] = useState(false);
  const pending = useSyncExternalStore(
    subscribeToSubmissionGuard,
    pendingSubmission,
    serverSubmissionSnapshot,
  );
  const [created, setCreated] = useState<CollectionRequest | null>(null);
  const submitting = useRef(false);
  const items = Object.values(selected);
  const area = areas?.find((item) => item.id === areaId);
  const estimate =
    items.length && items.every((item) => /^\d+\.\d{3}$/.test(item.kg))
      ? previewEstimate(
          items.map((item) => ({
            kg: item.kg,
            price: item.category.pricePerKg,
          })),
        )
      : null;

  useEffect(() => {
    const controller = new AbortController();
    getAreas(controller.signal)
      .then((result) => {
        if (!controller.signal.aborted) {
          setAreas(result);
          setAreaError("");
        }
      })
      .catch((reason: unknown) => {
        if (!controller.signal.aborted)
          setAreaError(
            reason instanceof Error
              ? reason.message
              : "Areas could not be loaded.",
          );
      });
    return () => controller.abort();
  }, [areaRevision]);

  function toggle(category: Category) {
    setReview(false);
    setSelected((current) => {
      const next = { ...current };
      if (next[category.id]) delete next[category.id];
      else next[category.id] = { category, kg: "", description: "" };
      return next;
    });
  }
  function reviewDraft() {
    const next: string[] = [];
    if (!items.length || estimate === null)
      next.push(
        "Select a category and enter positive weights with three decimal places.",
      );
    if (!address.trim()) next.push("Enter a pickup address.");
    if (!area) next.push("Select an active service area.");
    if (!validPickupDate(date, new Date()))
      next.push("Choose today or a later date in Asia/Dhaka.");
    setErrors(next);
    setReview(next.length === 0);
  }
  async function submit() {
    if (
      submitting.current ||
      !review ||
      !area ||
      estimate === null ||
      pendingSubmission()
    )
      return;
    if (!validPickupDate(date, new Date())) {
      setErrors([
        "The pickup date has passed. Choose today or a later date in Asia/Dhaka.",
      ]);
      setReview(false);
      return;
    }
    submitting.current = true;
    setPendingSubmission(true);
    setBusy(true);
    setErrors([]);
    try {
      const result = await createRequest({
        categories: items.map(({ category, kg, description, image }) => ({
          categoryId: category.id,
          estimatedKg: kg,
          ...(description.trim() ? { description: description.trim() } : {}),
          ...(image ? { image } : {}),
        })),
        areaId,
        pickup: {
          address: address.trim(),
          cityOrArea: area.cityOrDistrict,
          preferredDate: date,
          preferredSlot: slot,
          ...(instructions.trim() ? { instructions: instructions.trim() } : {}),
        },
      });
      setPendingSubmission(false);
      setCreated(result);
    } catch (reason) {
      if (
        !(reason instanceof ApiError) ||
        reason.kind === "network" ||
        reason.kind === "invalid-response" ||
        (reason.status ?? 0) >= 500
      ) {
        setErrors([
          "The result could not be confirmed. Check your request history before submitting again.",
        ]);
      } else {
        setPendingSubmission(false);
        setErrors([reason.message]);
      }
    } finally {
      submitting.current = false;
      setBusy(false);
    }
  }
  if (created)
    return (
      <div className="space-y-4">
        <PageHeader
          title="Request submitted"
          description={`Request ${created.requestNumber} has been recorded.`}
        />
        <ButtonLink href={`/dashboard/requests/${created.id}`}>
          View request
        </ButtonLink>
      </div>
    );
  return (
    <div className="space-y-6">
      <PageHeader
        title="Request waste pickup"
        description="Choose materials, add pickup details and review your estimate."
      />
      {errors.length > 0 && (
        <Alert>
          <ul role="alert" className="list-disc pl-5">
            {errors.map((message) => (
              <li key={message}>{message}</li>
            ))}
          </ul>
        </Alert>
      )}
      {pending && !busy && (
        <Alert>
          <div className="space-y-3">
            <p role="alert">
              A previous submission could not be confirmed. Check your request
              history before submitting again.
            </p>
            <Link
              className="block font-medium text-primary underline"
              href="/dashboard/requests"
            >
              Check request history
            </Link>
            <Button
              variant="outline"
              onClick={() => {
                setPendingSubmission(false);
                setErrors([]);
              }}
            >
              I checked history, allow a new submission
            </Button>
          </div>
        </Alert>
      )}
      {review ? (
        <Card>
          <CardContent className="space-y-5 pt-5">
            <h2 className="text-xl font-semibold">Review request</h2>
            <div className="space-y-3">
              {items.map(({ category, kg, description, image }) => (
                <div
                  key={category.id}
                  className="flex flex-wrap justify-between gap-2 border-b pb-3"
                >
                  <div>
                    <p className="font-medium">{category.name}</p>
                    <p className="text-sm text-muted-foreground">
                      {kg} kg · BDT {category.pricePerKg} / kg
                    </p>
                    {description && <p className="text-sm">{description}</p>}
                    {image && (
                      <p className="text-xs text-muted-foreground">
                        Waste image attached
                      </p>
                    )}
                  </div>
                  <span className="text-sm">
                    BDT {previewEstimate([{ kg, price: category.pricePerKg }])}
                  </span>
                </div>
              ))}
            </div>
            <p className="font-semibold">Estimated total · BDT {estimate}</p>
            <p className="text-sm text-muted-foreground">
              Line amounts are displayed to two decimals. The total is rounded
              once.
            </p>
            <div className="space-y-1 text-sm">
              <p>
                {address} · {area?.name}, {area?.cityOrDistrict}
              </p>
              <p>
                {date} · {slot} {pickupSlots[slot]} (Asia/Dhaka)
              </p>
              {instructions && <p>{instructions}</p>}
            </div>
            <div className="flex flex-wrap gap-3">
              <Button
                variant="outline"
                disabled={busy}
                onClick={() => {
                  setReview(false);
                  setErrors([]);
                }}
              >
                Edit details
              </Button>
              <Button disabled={busy || pending} onClick={submit}>
                {busy ? "Submitting…" : "Submit request"}
              </Button>
            </div>
          </CardContent>
        </Card>
      ) : (
        <form
          className="space-y-6"
          onSubmit={(event) => {
            event.preventDefault();
            reviewDraft();
          }}
        >
          <Card>
            <CardContent className="space-y-4 pt-5">
              <h2 className="text-xl font-semibold">Waste categories</h2>
              {loading ? (
                <LoadingState label="Loading categories" />
              ) : error ? (
                <Alert>
                  <p role="alert">{error}</p>
                  <Button variant="outline" onClick={retry} type="button">
                    Try again
                  </Button>
                </Alert>
              ) : !data?.data.length ? (
                <EmptyState title="No active categories" />
              ) : (
                <div className="grid gap-3 sm:grid-cols-2">
                  {data.data.map((category) => (
                    <label
                      key={category.id}
                      className="flex items-start gap-3 rounded-xl border p-3"
                    >
                      <input
                        type="checkbox"
                        className="mt-1"
                        checked={!!selected[category.id]}
                        onChange={() => toggle(category)}
                      />
                      <span>
                        <span className="block font-medium">
                          {category.name}
                        </span>
                        <span className="block text-sm text-muted-foreground">
                          {category.description}
                        </span>
                        <span className="text-sm">
                          BDT {category.pricePerKg} / kg
                        </span>
                      </span>
                    </label>
                  ))}
                </div>
              )}
              {data && data.meta.totalPages > 1 && (
                <div className="flex items-center gap-3">
                  <Button
                    type="button"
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
                    type="button"
                    variant="outline"
                    disabled={page >= data.meta.totalPages}
                    onClick={() => setPage(page + 1)}
                  >
                    Next
                  </Button>
                </div>
              )}
              {items.map(({ category, kg, description, image }) => (
                <div
                  key={category.id}
                  className="space-y-3 rounded-xl bg-muted p-4"
                >
                  <div className="flex items-center justify-between gap-3">
                    <h3 className="font-semibold">{category.name}</h3>
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => toggle(category)}
                    >
                      Remove
                    </Button>
                  </div>
                  <Label htmlFor={"kg-" + category.id}>Estimated kg</Label>
                  <Input
                    id={"kg-" + category.id}
                    inputMode="decimal"
                    placeholder="1.250"
                    value={kg}
                    onChange={(event) => {
                      const value = event.target.value;
                      setSelected((current) => ({
                        ...current,
                        [category.id]: { ...current[category.id], kg: value },
                      }));
                    }}
                  />
                  <Label htmlFor={"description-" + category.id}>
                    Description (optional)
                  </Label>
                  <Textarea
                    id={"description-" + category.id}
                    value={description}
                    onChange={(event) => {
                      const value = event.target.value;
                      setSelected((current) => ({
                        ...current,
                        [category.id]: {
                          ...current[category.id],
                          description: value,
                        },
                      }));
                    }}
                  />
                  <div className="space-y-2">
                    <Label>Waste image (optional)</Label>
                    <div className="flex flex-wrap items-center gap-3">
                      <ImageUpload
                        purpose="REQUEST_IMAGE"
                        label={
                          image ? "Replace waste image" : "Upload waste image"
                        }
                        onUploaded={(reference) => {
                          setSelected((current) => ({
                            ...current,
                            [category.id]: {
                              ...current[category.id],
                              image: reference,
                            },
                          }));
                        }}
                      />
                      {image && (
                        <Button
                          type="button"
                          variant="ghost"
                          onClick={() => {
                            setSelected((current) => ({
                              ...current,
                              [category.id]: {
                                ...current[category.id],
                                image: undefined,
                              },
                            }));
                          }}
                        >
                          Remove image
                        </Button>
                      )}
                    </div>
                  </div>
                </div>
              ))}
              <p className="font-medium">
                Estimated total · {estimate === null ? "—" : "BDT " + estimate}
              </p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="space-y-4 pt-5">
              <h2 className="text-xl font-semibold">Pickup details</h2>
              <div className="space-y-2">
                <Label htmlFor="pickup-address">Pickup address</Label>
                <Input
                  id="pickup-address"
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="pickup-area">Service area</Label>
                {areaError ? (
                  <div role="alert">
                    <p>{areaError}</p>
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => setAreaRevision((n) => n + 1)}
                    >
                      Retry areas
                    </Button>
                  </div>
                ) : !areas ? (
                  <LoadingState label="Loading service areas" />
                ) : !areas.length ? (
                  <p>No active service areas are available.</p>
                ) : (
                  <select
                    id="pickup-area"
                    className="h-9 w-full rounded-lg border bg-background px-3"
                    value={areaId}
                    onChange={(e) => setAreaId(e.target.value)}
                  >
                    <option value="">Choose a service area</option>
                    {areas.map((item) => (
                      <option key={item.id} value={item.id}>
                        {item.name}, {item.cityOrDistrict}
                      </option>
                    ))}
                  </select>
                )}
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="pickup-date">Date in Asia/Dhaka</Label>
                  <Input
                    id="pickup-date"
                    type="date"
                    min={dhakaDate(new Date())}
                    value={date}
                    onChange={(e) => setDate(e.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="pickup-slot">Time slot</Label>
                  <select
                    id="pickup-slot"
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
              </div>
              <div className="space-y-2">
                <Label htmlFor="pickup-instructions">
                  Instructions (optional)
                </Label>
                <Textarea
                  id="pickup-instructions"
                  value={instructions}
                  onChange={(e) => setInstructions(e.target.value)}
                />
              </div>
            </CardContent>
          </Card>
          <Button type="submit">Review request</Button>
        </form>
      )}
    </div>
  );
}
