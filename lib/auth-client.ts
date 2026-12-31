"use client";

import { createAuthClient } from "better-auth/react";
import { jwtClient } from "better-auth/client/plugins";
import { getAuthBaseUrl } from "@/lib/env";

export const authClient = createAuthClient({
  baseURL: getAuthBaseUrl(),
  fetchOptions: { credentials: "include" },
  plugins: [jwtClient()],
});

export async function refreshClientSession() {
  try {
    await authClient.$store.atoms.session.get().refetch();
  } catch {
    // WorkspaceGuard revalidates on mount if the background refresh fails.
  }
}
