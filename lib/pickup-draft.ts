export const pickupSlots = {
  MORNING: "09:00–12:00",
  AFTERNOON: "12:00–15:00",
  EVENING: "15:00–18:00",
} as const;
export type PickupSlot = keyof typeof pickupSlots;

function scaled(value: string, places: number): bigint | null {
  if (!/^\d+(?:\.\d+)?$/.test(value)) return null;
  const [whole, fraction = ""] = value.split(".");
  if (fraction.length > places) return null;
  return BigInt(whole + fraction.padEnd(places, "0"));
}

// An informational preview. The backend calculates the authoritative total.
export function previewEstimate(
  items: { kg: string; price: string }[],
): string | null {
  let total = BigInt(0);
  for (const item of items) {
    const grams = scaled(item.kg, 3);
    const paisa = scaled(item.price, 2);
    if (grams === null || grams <= BigInt(0) || paisa === null) return null;
    total += grams * paisa;
  }
  const rounded = (total + BigInt(500)) / BigInt(1000);
  return (
    (rounded / BigInt(100)).toString() +
    "." +
    (rounded % BigInt(100)).toString().padStart(2, "0")
  );
}

export function dhakaDate(now: Date): string {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Dhaka",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(now);
  return ["year", "month", "day"]
    .map((type) => parts.find((part) => part.type === type)?.value)
    .join("-");
}

export function validPickupDate(value: string, now: Date): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(value + "T00:00:00.000Z");
  return (
    !Number.isNaN(date.getTime()) &&
    date.toISOString().slice(0, 10) === value &&
    value >= dhakaDate(now)
  );
}
