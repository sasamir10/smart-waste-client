import assert from "node:assert/strict";
import test from "node:test";
import {
  validateChangePassword,
  validateNewPassword,
} from "../lib/account-security.ts";

test("validateNewPassword enforces EcoLoop password policy and confirmation", () => {
  assert.equal(
    validateNewPassword("short1", "short1"),
    "Password must be between 8 and 128 characters.",
  );
  assert.equal(
    validateNewPassword("onlyletters", "onlyletters"),
    "Password must contain at least one letter and one number.",
  );
  assert.equal(
    validateNewPassword("12345678", "12345678"),
    "Password must contain at least one letter and one number.",
  );
  assert.equal(
    validateNewPassword("EcoLoop123", "EcoLoop124"),
    "New password and confirmation do not match.",
  );
  assert.equal(validateNewPassword("EcoLoop123", "EcoLoop123"), null);
});

test("validateChangePassword requires current password and distinct new password", () => {
  assert.equal(
    validateChangePassword("", "EcoLoop123", "EcoLoop123"),
    "Current password is required.",
  );
  assert.equal(
    validateChangePassword("EcoLoop123", "EcoLoop123", "EcoLoop123"),
    "New password must be different from your current password.",
  );
  assert.equal(
    validateChangePassword("EcoLoop123", "EcoLoop456", "EcoLoop456"),
    null,
  );
});
