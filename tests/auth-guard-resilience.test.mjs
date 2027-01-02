import assert from "node:assert/strict";
import test from "node:test";
import {
  ApiError,
  classifyTokenFailure,
  fetchBearerToken,
} from "../lib/api/errors.ts";
import {
  decideProfileError,
  decideProfileSuccess,
  decideSessionState,
  isDefinitiveUnauthenticatedError,
  isTransientAuthError,
} from "../lib/auth/guard-state.ts";
import { getApiBaseUrl, getAuthBaseUrl } from "../lib/env.ts";
import { resolveBackendOrigin } from "../next.config.ts";

test("classifyTokenFailure distinguishes genuine 401/403 from transient 5xx, 429, and network errors", () => {
  const unauth401 = classifyTokenFailure({ status: 401, message: "Unauthorized" });
  assert.equal(unauth401.status, 401);
  assert.equal(unauth401.code, "AUTHENTICATION_REQUIRED");
  assert.equal(isDefinitiveUnauthenticatedError(unauth401), true);

  const err503 = classifyTokenFailure({ status: 503, message: "Service Unavailable" });
  assert.equal(err503.status, 503);
  assert.equal(err503.code, "AUTH_UNAVAILABLE");
  assert.equal(isTransientAuthError(err503), true);
  assert.equal(isDefinitiveUnauthenticatedError(err503), false);

  const err429 = classifyTokenFailure({ status: 429, message: "Too Many Requests" });
  assert.equal(err429.status, 429);
  assert.equal(err429.code, "RATE_LIMITED");
  assert.equal(isTransientAuthError(err429), true);

  const netErr = classifyTokenFailure({ message: "Failed to fetch" });
  assert.equal(netErr.kind, "network");
  assert.equal(netErr.status, undefined);
  assert.equal(isTransientAuthError(netErr), true);
});

test("fetchBearerToken deduplicates concurrent token requests and preserves network errors", async () => {
  let calls = 0;
  const tokens = await Promise.all([
    fetchBearerToken(async () => {
      calls++;
      await new Promise((r) => setTimeout(r, 10));
      return { data: { token: "jwt-abc" }, error: null };
    }),
    fetchBearerToken(async () => {
      calls++;
      return { data: { token: "jwt-abc" }, error: null };
    }),
  ]);
  assert.deepEqual(tokens, ["jwt-abc", "jwt-abc"]);
  assert.equal(calls, 1);

  await assert.rejects(
    fetchBearerToken(async () => {
      throw new TypeError("NetworkError");
    }),
    (err) => err instanceof ApiError && err.kind === "network",
  );
});

test("WorkspaceGuard decisions keep ADMIN authenticated during transient failures and redirect on real unauthenticated states", () => {
  const path = "/admin/dashboard";

  // 1. Temporary network failure on profile endpoint does NOT redirect to login
  const netDecision = decideProfileError(
    new ApiError("network", "Backend unreachable"),
    path,
  );
  assert.equal(netDecision.type, "error");

  // 2. Temporary HTTP 503 does NOT trigger a login redirect
  const d503 = decideProfileError(
    new ApiError("http", "Service Unavailable", 503, "AUTH_UNAVAILABLE"),
    path,
  );
  assert.equal(d503.type, "error");

  // 3. Temporary timeout / 504 / 429 does NOT destroy authenticated state
  const d504 = decideProfileError(
    new ApiError("http", "Gateway Timeout", 504),
    path,
  );
  assert.equal(d504.type, "error");
  const d429 = decideProfileError(
    new ApiError("http", "Rate limited", 429, "RATE_LIMITED"),
    path,
  );
  assert.equal(d429.type, "error");

  // Transient session fetch error does NOT redirect to login
  const sessionTransient = decideSessionState({
    session: null,
    sessionError: { status: 503, message: "Cold start" },
    pathname: path,
  });
  assert.equal(sessionTransient?.type, "error");

  // 4. First-mount null session triggers a recheck before redirecting, preventing first-login race
  const initialNullSession = decideSessionState({
    session: null,
    sessionError: null,
    pathname: "/operator/dashboard",
    hasRechecked: false,
  });
  assert.deepEqual(initialNullSession, { type: "recheck" });

  // Once recheck completes and session is still missing, redirect to login
  const missingSession = decideSessionState({
    session: null,
    sessionError: null,
    pathname: path,
    hasRechecked: true,
  });
  assert.deepEqual(missingSession, {
    type: "redirect",
    to: "/login?returnTo=%2Fadmin%2Fdashboard",
  });

  // Once recheck hydrates Operator session, Operator reaches /operator/dashboard on first attempt
  assert.equal(
    decideSessionState({
      session: { user: { id: "op-1" } },
      sessionError: null,
      pathname: "/operator/dashboard",
      hasRechecked: false,
    }),
    null,
  );
  assert.deepEqual(
    decideProfileSuccess(
      {
        id: "op-profile-1",
        name: "Operator",
        email: "op@ecoloop.test",
        phone: "+8801711111111",
        role: "OPERATOR",
        isActive: true,
      },
      "operator",
      "/operator/dashboard",
    ),
    { type: "ready" },
  );

  // 5 & 6. Role redirects remain accurate for ADMIN, OPERATOR, CUSTOMER
  const adminProfile = {
    id: "p1",
    name: "Admin",
    email: "a@ecoloop.test",
    phone: null,
    role: "ADMIN",
    isActive: true,
  };
  assert.deepEqual(decideProfileSuccess(adminProfile, "admin", path), {
    type: "ready",
  });
  assert.deepEqual(
    decideProfileSuccess(adminProfile, "customer", "/dashboard"),
    { type: "redirect", to: "/admin/dashboard" },
  );
  assert.deepEqual(
    decideProfileSuccess(
      { ...adminProfile, role: "OPERATOR" },
      "admin",
      "/admin/dashboard",
    ),
    { type: "redirect", to: "/operator/dashboard" },
  );
  assert.deepEqual(
    decideProfileSuccess(
      { ...adminProfile, role: "CUSTOMER", phone: "+8801711111111" },
      "admin",
      "/admin/dashboard",
    ),
    { type: "redirect", to: "/dashboard" },
  );

  // 7. Real 401 or ACCOUNT_INACTIVE redirects securely to login
  assert.deepEqual(
    decideProfileError(
      new ApiError("http", "Unauthorized", 401, "AUTHENTICATION_REQUIRED"),
      path,
    ),
    { type: "redirect", to: "/login?returnTo=%2Fadmin%2Fdashboard" },
  );
  assert.deepEqual(
    decideProfileError(
      new ApiError("http", "Inactive", 403, "ACCOUNT_INACTIVE"),
      path,
    ),
    { type: "redirect", to: "/login?returnTo=%2Fadmin%2Fdashboard" },
  );
});

test("client API and proxy configuration enforce same-origin routing and safe backend targets", () => {
  assert.equal(getApiBaseUrl(), "/api");
  assert.equal(getAuthBaseUrl(), "http://localhost:3000");

  assert.equal(
    resolveBackendOrigin("https://smart-waste-server-mu5n.onrender.com", undefined),
    "https://smart-waste-server-mu5n.onrender.com",
  );
  assert.equal(
    resolveBackendOrigin(undefined, "https://smart-waste-server-mu5n.onrender.com/api"),
    "https://smart-waste-server-mu5n.onrender.com",
  );
  assert.equal(
    resolveBackendOrigin("javascript:alert(1)", "/api"),
    "http://localhost:5000",
  );
});
