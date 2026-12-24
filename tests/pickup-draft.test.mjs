import assert from "node:assert/strict";
import test from "node:test";
import {
  dhakaDate,
  pickupSlots,
  previewEstimate,
  validPickupDate,
} from "../lib/pickup-draft.ts";

test("preview uses total level half up rounding", () => {
  assert.equal(
    previewEstimate([
      { kg: "1.250", price: "12.30" },
      { kg: "0.125", price: "8.00" },
    ]),
    "16.38",
  );
  assert.equal(
    previewEstimate([
      { kg: "0.500", price: "0.01" },
      { kg: "0.500", price: "0.01" },
    ]),
    "0.01",
  );
  assert.equal(previewEstimate([{ kg: "0.499", price: "0.01" }]), "0.00");
  assert.equal(previewEstimate([{ kg: "0.500", price: "0.01" }]), "0.01");
  assert.equal(previewEstimate([{ kg: "1.0001", price: "1.00" }]), null);
});

test("pickup dates use the Dhaka calendar", () => {
  const now = new Date("2026-12-22T18:00:00Z");
  assert.equal(dhakaDate(now), "2026-12-23");
  assert.equal(validPickupDate("2026-12-22", now), false);
  assert.equal(validPickupDate("2026-12-23", now), true);
  assert.equal(validPickupDate("2026-02-30", now), false);
  assert.deepEqual(Object.keys(pickupSlots), [
    "MORNING",
    "AFTERNOON",
    "EVENING",
  ]);
});
