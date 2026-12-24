"use client";

import { useState } from "react";
import { z } from "zod";
import { useCategoryPage } from "@/components/catalog/use-category-page";
import { EmptyState } from "@/components/shared/empty-state";
import { LoadingState } from "@/components/shared/loading-state";
import { PageHeader } from "@/components/shared/page-header";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import type { Category } from "@/lib/api/categories";
import {
  dhakaDate,
  pickupSlots,
  previewEstimate,
  validPickupDate,
  type PickupSlot,
} from "@/lib/pickup-draft";

type Selection = { category: Category; kg: string };
const weight = /^\d+\.\d{3}$/;
const draftSchema = z.object({
  address: z.string().trim().min(1, "Enter a pickup address."),
  city: z.string().trim().min(1, "Enter the city or area."),
  date: z
    .string()
    .refine(
      (value) => validPickupDate(value, new Date()),
      "Choose a valid date on or after today in Dhaka.",
    ),
  slot: z.enum(["MORNING", "AFTERNOON", "EVENING"]),
});

export function PickupDraft() {
  const [page, setPage] = useState(1);
  const { data, error, loading, retry } = useCategoryPage(page, "");
  const [selected, setSelected] = useState<Record<string, Selection>>({});
  const [address, setAddress] = useState("");
  const [city, setCity] = useState("");
  const [date, setDate] = useState("");
  const [slot, setSlot] = useState<PickupSlot>("MORNING");
  const [instructions, setInstructions] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [review, setReview] = useState(false);
  const items = Object.values(selected);
  const estimate =
    items.length && items.every(({ kg }) => weight.test(kg))
      ? previewEstimate(
          items.map(({ category, kg }) => ({ kg, price: category.pricePerKg })),
        )
      : null;

  function toggle(category: Category) {
    setReview(false);
    setSelected((current) => {
      const next = { ...current };
      if (next[category.id]) delete next[category.id];
      else next[category.id] = { category, kg: "" };
      return next;
    });
  }
  function reviewDraft() {
    const result = draftSchema.safeParse({ address, city, date, slot });
    const next: Record<string, string> = {};
    if (!result.success)
      for (const issue of result.error.issues)
        next[String(issue.path[0])] ??= issue.message;
    if (!items.length || estimate === null)
      next.weights =
        "Select at least one category and enter positive weights with three decimal places.";
    setErrors(next);
    setReview(Object.keys(next).length === 0);
  }
  return (
    <div className="space-y-6">
      <PageHeader
        title="New collection request"
        description="Prepare a pickup draft using the current public catalog."
      />
      <Alert>
        <p>
          Request submission and collection area selection are unavailable until
          the protected services are connected.
        </p>
      </Alert>
      <form
        className="space-y-6"
        onSubmit={(event) => {
          event.preventDefault();
          reviewDraft();
        }}
      >
        <Card>
          <CardContent className="space-y-4 pt-4">
            <h2 className="text-section-title font-semibold">
              Choose waste categories
            </h2>
            {loading ? (
              <LoadingState label="Loading categories" />
            ) : error ? (
              <div className="space-y-2">
                <p role="alert">{error}</p>
                <Button type="button" variant="outline" onClick={retry}>
                  Try again
                </Button>
              </div>
            ) : !data?.data.length ? (
              <EmptyState title="No active categories" />
            ) : (
              <div className="grid gap-2 sm:grid-cols-2">
                {data.data.map((category) => (
                  <label
                    key={category.id}
                    className="flex cursor-pointer items-center gap-3 rounded-lg border p-3"
                  >
                    <input
                      type="checkbox"
                      checked={!!selected[category.id]}
                      onChange={() => toggle(category)}
                    />
                    <span className="text-sm">
                      {category.name} · BDT {category.pricePerKg}/kg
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
            {items.map(({ category, kg }) => (
              <div
                key={category.id}
                className="grid items-end gap-2 sm:grid-cols-[1fr_1fr_auto]"
              >
                <Label htmlFor={"kg-" + category.id}>
                  {category.name} weight (kg)
                </Label>
                <Input
                  id={"kg-" + category.id}
                  inputMode="decimal"
                  placeholder="0.000"
                  value={kg}
                  onChange={(event) => {
                    const value = event.target.value;
                    setReview(false);
                    setSelected((current) => ({
                      ...current,
                      [category.id]: { category, kg: value },
                    }));
                  }}
                />
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => toggle(category)}
                >
                  Remove
                </Button>
              </div>
            ))}
            {errors.weights && (
              <p className="text-sm text-destructive" role="alert">
                {errors.weights}
              </p>
            )}
            <p className="font-medium">
              Estimated total{" "}
              {estimate === null || !items.length ? "—" : "BDT " + estimate}
            </p>
            <p className="text-sm text-muted-foreground">
              The backend will calculate the authoritative estimate when
              submission is available.
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="space-y-4 pt-4">
            <h2 className="text-section-title font-semibold">Pickup details</h2>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="pickup-address">Address</Label>
                <Input
                  id="pickup-address"
                  value={address}
                  onChange={(e) => {
                    setAddress(e.target.value);
                    setReview(false);
                  }}
                  aria-invalid={!!errors.address}
                />
                {errors.address && (
                  <p className="text-sm text-destructive">{errors.address}</p>
                )}
              </div>
              <div className="space-y-2">
                <Label htmlFor="pickup-city">City or area</Label>
                <Input
                  id="pickup-city"
                  value={city}
                  onChange={(e) => {
                    setCity(e.target.value);
                    setReview(false);
                  }}
                  aria-invalid={!!errors.city}
                />
                {errors.city && (
                  <p className="text-sm text-destructive">{errors.city}</p>
                )}
              </div>
              <div className="space-y-2">
                <Label htmlFor="pickup-date">Date in Asia/Dhaka</Label>
                <Input
                  id="pickup-date"
                  type="date"
                  min={dhakaDate(new Date())}
                  value={date}
                  onChange={(e) => {
                    setDate(e.target.value);
                    setReview(false);
                  }}
                  aria-invalid={!!errors.date}
                />
                {errors.date && (
                  <p className="text-sm text-destructive">{errors.date}</p>
                )}
              </div>
              <div className="space-y-2">
                <Label htmlFor="pickup-slot">Time slot</Label>
                <select
                  id="pickup-slot"
                  className="h-9 w-full rounded-lg border border-input bg-background px-3 text-sm"
                  value={slot}
                  onChange={(e) => {
                    setSlot(e.target.value as PickupSlot);
                    setReview(false);
                  }}
                >
                  {Object.entries(pickupSlots).map(([key, time]) => (
                    <option key={key} value={key}>
                      {key} {time}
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
                onChange={(e) => {
                  setInstructions(e.target.value);
                  setReview(false);
                }}
              />
            </div>
            <p className="text-sm text-muted-foreground">
              Collection area selection will be available with the protected
              request service.
            </p>
          </CardContent>
        </Card>
        <Button type="submit">Review draft</Button>
      </form>
      {review && (
        <Card>
          <CardContent className="space-y-2 pt-4" role="status">
            <h2 className="text-section-title font-semibold">Draft review</h2>
            <p>
              {items
                .map(({ category, kg }) => category.name + " " + kg + " kg")
                .join(", ")}
            </p>
            <p>
              {address}, {city} · {date} · {slot} {pickupSlots[slot]}
            </p>
            {instructions && <p>{instructions}</p>}
            <p>Estimated total BDT {estimate}</p>
            <p className="text-sm text-muted-foreground">
              Draft only. Submission is currently unavailable.
            </p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
