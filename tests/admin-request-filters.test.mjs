import assert from "node:assert/strict";
import test from "node:test";
import {
  adminRequestFilterQuery,
  parseAdminRequestFilters,
} from "../lib/admin-request-filters.ts";

test("request filters and page round-trip through URL parameters", () => {
  const parsed = parseAdminRequestFilters({
    q: " paper ",
    requestStatus: "SCHEDULED",
    page: "3",
    order: "asc",
    from: "2026-12-01",
  });
  const query = adminRequestFilterQuery(parsed.filters, parsed.page);
  assert.deepEqual(
    parseAdminRequestFilters(Object.fromEntries(new URLSearchParams(query))),
    parsed,
  );
});

test("invalid URL values fall back to defaults", () => {
  const parsed = parseAdminRequestFilters({
    requestStatus: "UNKNOWN",
    areaId: "bad",
    from: "2026-02-30",
    page: "-1",
    order: "other",
  });
  assert.equal(parsed.filters.requestStatus, "");
  assert.equal(parsed.filters.areaId, "");
  assert.equal(parsed.filters.from, "");
  assert.equal(parsed.filters.order, "desc");
  assert.equal(parsed.page, 1);
});
