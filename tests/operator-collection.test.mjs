import assert from "node:assert/strict";
import test from "node:test";
import {
  collectionInstant,
  dhakaDateTime,
  reconcilesInGrams,
  validActualWeights,
} from "../lib/operator-collection.ts";

test("collection quantities allow zero lines and require positive total", () => {
  assert.equal(validActualWeights(["0.000", "1.250"]), true);
  for (const values of [
    [],
    ["0.000"],
    ["-1.000"],
    ["1.0001"],
    ["Infinity"],
    ["1"],
  ])
    assert.equal(validActualWeights(values), false);
});
test("collection timestamps use the Dhaka calendar", () => {
  assert.equal(
    dhakaDateTime(new Date("2026-12-22T18:15:00Z")),
    "2026-12-23T00:15",
  );
  assert.equal(
    collectionInstant("2026-12-23T00:15"),
    "2026-12-22T18:15:00.000Z",
  );
  assert.equal(collectionInstant("2026-02-30T09:00"), null);
  assert.equal(collectionInstant("2026-12-23T24:00"), null);
});

test("recycling reconciliation uses exact integer gram math", () => {
  assert.equal(reconcilesInGrams("1.001", "0.999", "0.002"), true);
  assert.equal(reconcilesInGrams("20", "15", "5"), true);
  assert.equal(reconcilesInGrams("1.001", "0.999", "0.003"), false);
  assert.equal(reconcilesInGrams("1.000", "0.500", "-0.500"), false);
});
