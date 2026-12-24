import assert from "node:assert/strict";
import test from "node:test";
import { normalizeCustomerPhone } from "../lib/customer-profile.ts";

test("profile phone validation matches the API length rules", () => {
  assert.equal(normalizeCustomerPhone("  +880 12345  "), "+880 12345");
  assert.equal(normalizeCustomerPhone("   "), null);
  assert.equal(normalizeCustomerPhone("1".repeat(32)), "1".repeat(32));
  assert.equal(normalizeCustomerPhone("1".repeat(33)), null);
});
