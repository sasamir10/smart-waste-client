import assert from "node:assert/strict";
import test from "node:test";
import {
  workspaces,
  getWorkspaceLink,
  getWorkspaceSections,
  getActiveNavigationItem,
} from "../lib/navigation/workspaces.ts";
import {
  buildRecyclingSummaryItems,
  formatDhakaDate,
  formatPaymentMethod,
  getPaymentRequestReference,
} from "../lib/customer-payments.ts";
import {
  MAX_ASSISTANT_HISTORY_ENTRY_CHARS,
  MAX_ASSISTANT_HISTORY_TURNS,
  MAX_ASSISTANT_TOTAL_HISTORY_CHARS,
  prepareAssistantHistory,
} from "../lib/assistant-history.ts";

test("customer sidebar links resolve to valid dashboard routes including assistant and profile", () => {
  const resolved = workspaces.customer.items.map((item) => ({
    label: item.label,
    href: getWorkspaceLink(item.href),
  }));

  assert.deepEqual(resolved, [
    { label: "Overview", href: "/dashboard" },
    { label: "New Collection Request", href: "/dashboard/request-pickup" },
    { label: "My Requests", href: "/dashboard/requests" },
    { label: "Payment History", href: "/dashboard/payments" },
    { label: "Waste Assistant", href: "/dashboard/assistant" },
    { label: "Profile", href: "/dashboard/profile" },
  ]);

  assert.equal(getWorkspaceLink("/customer/assistant"), "/dashboard/assistant");
  assert.deepEqual(getWorkspaceSections("customer"), [
    { section: "request-pickup" },
    { section: "requests" },
    { section: "payments" },
  ]);
  assert.equal(
    getActiveNavigationItem("customer", "/dashboard/assistant")?.label,
    "Waste Assistant",
  );
  assert.equal(
    getActiveNavigationItem("customer", "/dashboard/profile")?.label,
    "Profile",
  );
});

test("payment request references build /dashboard/requests/[id] links and handle missing references", () => {
  const populated = getPaymentRequestReference({
    requestId: {
      id: "65f000000000000000000001",
      requestNumber: "REQ-2026-0042",
      createdAt: "2026-12-20T06:00:00.000Z",
    },
  });
  assert.equal(populated.requestId, "65f000000000000000000001");
  assert.equal(
    populated.requestHref,
    "/dashboard/requests/65f000000000000000000001",
  );
  assert.equal(populated.requestNumber, "REQ-2026-0042");
  assert.equal(populated.requestDate, "2026-12-20T06:00:00.000Z");

  const stringRef = getPaymentRequestReference({
    requestId: "65f000000000000000000002",
  });
  assert.equal(
    stringRef.requestHref,
    "/dashboard/requests/65f000000000000000000002",
  );
  assert.equal(stringRef.requestNumber, null);

  for (const missing of [undefined, null, "", "   "]) {
    const empty = getPaymentRequestReference({ requestId: missing });
    assert.equal(empty.requestId, null);
    assert.equal(empty.requestHref, null);
    assert.equal(empty.requestNumber, null);
    assert.equal(empty.requestDate, null);
  }
});

test("payment method and Dhaka date formatting handle persisted and missing values", () => {
  assert.equal(formatPaymentMethod("BKASH-bKash"), "BKASH-bKash");
  assert.equal(formatPaymentMethod(null), "Not recorded");
  assert.equal(formatPaymentMethod("   "), "Not recorded");
  assert.equal(formatDhakaDate("2026-12-20T18:30:00.000Z"), "21 Dec 2026");
  assert.equal(formatDhakaDate(null), null);
  assert.equal(formatDhakaDate("not-a-date"), null);
});

test("buildRecyclingSummaryItems maps empty and populated recycling records", () => {
  assert.deepEqual(
    buildRecyclingSummaryItems([], [{ categoryId: "c1", categoryName: "Plastic" }]),
    [],
  );
  assert.deepEqual(
    buildRecyclingSummaryItems(undefined, [
      { categoryId: "c1", categoryName: "Plastic" },
    ]),
    [],
  );

  const items = buildRecyclingSummaryItems(
    [
      {
        id: "r1",
        categoryId: "c1",
        actualKg: "10.000",
        recyclableKg: "7.500",
        nonRecyclableKg: "2.500",
        status: "PROCESSED",
        centerId: {
          id: "ctr1",
          name: "Dhaka Green Center",
          isActive: true,
        },
        notes: "Sorted clean PET",
      },
    ],
    [{ categoryId: "c1", categoryName: "Plastic" }],
  );

  assert.deepEqual(items, [
    {
      id: "r1",
      categoryName: "Plastic",
      status: "PROCESSED",
      actualKg: "10.000",
      recyclableKg: "7.500",
      nonRecyclableKg: "2.500",
      centerName: "Dhaka Green Center",
      notes: "Sorted clean PET",
    },
  ]);
});

test("prepareAssistantHistory preserves long assistant turns and bounds count and total characters", () => {
  const longReply = "Rinse plastic bottles. ".repeat(70);
  assert.ok(longReply.length > 1000);
  const preserved = prepareAssistantHistory([
    { role: "user", text: "How to recycle?" },
    { role: "model", text: longReply },
  ]);
  assert.equal(preserved.length, 2);
  assert.equal(preserved[1].text, longReply.trim());

  const manyTurns = Array.from({ length: 14 }, (_, i) => ({
    role: (i % 2 === 0 ? "user" : "model"),
    text: `turn-${i}`,
  }));
  const boundedCount = prepareAssistantHistory(manyTurns);
  assert.equal(boundedCount.length, MAX_ASSISTANT_HISTORY_TURNS);
  assert.equal(boundedCount[0].text, "turn-4");

  const oversizedTurns = [
    { role: "model", text: "a".repeat(MAX_ASSISTANT_HISTORY_ENTRY_CHARS + 500) },
    { role: "model", text: "b".repeat(4000) },
    { role: "model", text: "c".repeat(4000) },
    { role: "model", text: "d".repeat(4000) },
  ];
  const boundedChars = prepareAssistantHistory(oversizedTurns);
  const totalChars = boundedChars.reduce((s, t) => s + t.text.length, 0);
  assert.ok(totalChars <= MAX_ASSISTANT_TOTAL_HISTORY_CHARS);
  assert.equal(boundedChars.length, 3);
});
