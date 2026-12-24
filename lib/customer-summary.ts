import type { CollectionRequest } from "./api/customer";

function units(value: string, scale: number): bigint {
  const [whole, fraction = ""] = value.split(".");
  return BigInt(whole + fraction.padEnd(scale, "0"));
}
function formatted(value: bigint, scale: number): string {
  const text = value.toString().padStart(scale + 1, "0");
  return text.slice(0, -scale) + "." + text.slice(-scale);
}

export function summarizeRequests(requests: CollectionRequest[]) {
  let grams = BigInt(0);
  let paidPaisa = BigInt(0);
  for (const request of requests) {
    for (const category of request.categories) {
      if (category.actualKg) grams += units(category.actualKg, 3);
    }
    if (request.paymentStatus === "PAID" && request.finalFee) {
      paidPaisa += units(request.finalFee, 2);
    }
  }
  return {
    total: requests.length,
    pending: requests.filter((r) =>
      ["REQUESTED", "APPROVED", "COLLECTED", "AWAITING_PAYMENT"].includes(
        r.requestStatus,
      ),
    ).length,
    scheduled: requests.filter((r) => r.requestStatus === "SCHEDULED").length,
    completed: requests.filter((r) => r.requestStatus === "COMPLETED").length,
    collectedKg: formatted(grams, 3),
    paidAmount: formatted(paidPaisa, 2),
  };
}

export function canCancel(status: CollectionRequest["requestStatus"]) {
  return (
    status === "REQUESTED" || status === "APPROVED" || status === "SCHEDULED"
  );
}
