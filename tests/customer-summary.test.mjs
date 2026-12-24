import assert from "node:assert/strict";
import test from "node:test";
import { canCancel, summarizeRequests } from "../lib/customer-summary.ts";

test("customer summary sums stored quantities and paid fees exactly", () => {
  const result = summarizeRequests([
    {
      requestStatus: "PAID",
      paymentStatus: "PAID",
      finalFee: "12.30",
      categories: [{ actualKg: "1.125" }],
    },
    {
      requestStatus: "COMPLETED",
      paymentStatus: "PAID",
      finalFee: "0.70",
      categories: [{ actualKg: "0.875" }],
    },
    { requestStatus: "SCHEDULED", paymentStatus: "UNPAID", categories: [{}] },
    { requestStatus: "REQUESTED", paymentStatus: "UNPAID", categories: [{}] },
  ]);
  assert.deepEqual(result, {
    total: 4,
    pending: 1,
    scheduled: 1,
    completed: 1,
    collectedKg: "2.000",
    paidAmount: "13.00",
  });
  assert.equal(summarizeRequests([]).paidAmount, "0.00");
});

test("cancellation is offered only before collection", () => {
  for (const status of ["REQUESTED", "APPROVED", "SCHEDULED"])
    assert.equal(canCancel(status), true);
  for (const status of [
    "REJECTED",
    "COLLECTED",
    "AWAITING_PAYMENT",
    "PAID",
    "COMPLETED",
    "CANCELLED",
  ])
    assert.equal(canCancel(status), false);
});
