// Store only a pending flag. Pickup details never enter browser storage.
const key = "smart-waste:pickup-submission-pending";
const changeEvent = "smart-waste:pickup-submission-change";
let current: boolean | null = null;

export function pendingSubmission(): boolean {
  if (current !== null) return current;
  try {
    return window.sessionStorage.getItem(key) === "1";
  } catch {
    return false;
  }
}

export function setPendingSubmission(pending: boolean) {
  current = pending;
  try {
    if (pending) window.sessionStorage.setItem(key, "1");
    else window.sessionStorage.removeItem(key);
  } catch {
    // The in-memory flag still protects the current page when storage is unavailable.
  }
  window.dispatchEvent(new Event(changeEvent));
}

export function subscribeToSubmissionGuard(listener: () => void) {
  window.addEventListener(changeEvent, listener);
  return () => window.removeEventListener(changeEvent, listener);
}

export function serverSubmissionSnapshot() {
  return false;
}
