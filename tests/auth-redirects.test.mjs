import assert from "node:assert/strict";
import test from "node:test";
import { dashboardForRole, safeReturnTo } from "../lib/auth/redirects.ts";

test("role destinations are derived from the verified application role", () => {
  assert.equal(dashboardForRole("ADMIN"), "/admin/dashboard");
  assert.equal(dashboardForRole("OPERATOR"), "/operator/dashboard");
  assert.equal(dashboardForRole("CUSTOMER"), "/dashboard");
});

test("return destinations reject external and malformed URLs", () => {
  assert.equal(safeReturnTo("/dashboard/requests"), "/dashboard/requests");
  for (const value of [
    null,
    "",
    "https://example.com",
    "//example.com",
    "/\\example.com",
    "/dashboard\r\nLocation: https://example.com",
  ]) {
    assert.equal(safeReturnTo(value), undefined);
  }
});
