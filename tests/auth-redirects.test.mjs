import assert from "node:assert/strict";
import test from "node:test";
import {
  completeProfilePath,
  dashboardForRole,
  needsCustomerProfileCompletion,
  safeReturnTo,
} from "../lib/auth/redirects.ts";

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

test("customer profile completion is required only for customers missing a phone", () => {
  assert.equal(
    needsCustomerProfileCompletion({ role: "CUSTOMER", phone: null }),
    true,
  );
  assert.equal(
    needsCustomerProfileCompletion({ role: "CUSTOMER", phone: "   " }),
    true,
  );
  assert.equal(
    needsCustomerProfileCompletion({ role: "CUSTOMER", phone: "+8801711111111" }),
    false,
  );
  assert.equal(
    needsCustomerProfileCompletion({ role: "ADMIN", phone: null }),
    false,
  );
  assert.equal(
    needsCustomerProfileCompletion({ role: "OPERATOR", phone: null }),
    false,
  );
  assert.equal(
    completeProfilePath("/dashboard/request-pickup"),
    "/complete-profile?returnTo=%2Fdashboard%2Frequest-pickup",
  );
  assert.equal(completeProfilePath("https://evil.example"), "/complete-profile");
});
