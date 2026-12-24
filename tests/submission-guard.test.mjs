import assert from "node:assert/strict";
import test from "node:test";
import {
  pendingSubmission,
  setPendingSubmission,
  subscribeToSubmissionGuard,
} from "../lib/submission-guard.ts";

test("pending submissions survive a reload and clear after confirmation", async () => {
  const values = new Map();
  const browser = new EventTarget();
  browser.sessionStorage = {
    getItem: (key) => values.get(key) ?? null,
    setItem: (key, value) => values.set(key, value),
    removeItem: (key) => values.delete(key),
  };
  globalThis.window = browser;
  try {
    let changes = 0;
    const unsubscribe = subscribeToSubmissionGuard(() => changes++);
    assert.equal(pendingSubmission(), false);
    setPendingSubmission(true);
    assert.equal(changes, 1);
    const reloaded = await import("../lib/submission-guard.ts?reload");
    assert.equal(reloaded.pendingSubmission(), true);
    setPendingSubmission(false);
    assert.equal(changes, 2);
    assert.equal(values.size, 0);
    unsubscribe();
  } finally {
    delete globalThis.window;
  }
});
