export function validActualWeights(values: string[]): boolean {
  return (
    values.length > 0 &&
    values.every((value) => /^\d+\.\d{3}$/.test(value)) &&
    values.some((value) => BigInt(value.replace(".", "")) > BigInt(0))
  );
}

export function toGrams(value: string): bigint | null {
  const trimmed = value.trim();
  if (!/^\d+(?:\.\d{1,3})?$/.test(trimmed)) return null;
  const [whole, fraction = ""] = trimmed.split(".");
  return BigInt(whole) * BigInt(1000) + BigInt(fraction.padEnd(3, "0"));
}

export function reconcilesInGrams(
  actualKg: string,
  recyclableKg: string,
  nonRecyclableKg: string,
): boolean {
  const actual = toGrams(actualKg);
  const recyclable = toGrams(recyclableKg);
  const nonRecyclable = toGrams(nonRecyclableKg);
  return (
    actual !== null &&
    recyclable !== null &&
    nonRecyclable !== null &&
    recyclable + nonRecyclable === actual
  );
}

export function dhakaDateTime(now: Date): string {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Dhaka",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).formatToParts(now);
  const part = (name: Intl.DateTimeFormatPartTypes) =>
    parts.find((p) => p.type === name)?.value;
  return (
    part("year") +
    "-" +
    part("month") +
    "-" +
    part("day") +
    "T" +
    part("hour") +
    ":" +
    part("minute")
  );
}

export function collectionInstant(value: string): string | null {
  if (!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(value)) return null;
  const marker = new Date(value + ":00.000Z");
  if (
    Number.isNaN(marker.getTime()) ||
    marker.toISOString().slice(0, 16) !== value
  )
    return null;
  const instant = new Date(value + ":00+06:00");
  return Number.isNaN(instant.getTime()) ? null : instant.toISOString();
}
