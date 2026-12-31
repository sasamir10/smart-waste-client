"use client";

import { useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { ApiError } from "@/lib/api/client";
import { getCurrentProfile } from "@/lib/api/auth";
import { authClient, refreshClientSession } from "@/lib/auth-client";
import {
  completeProfilePath,
  dashboardForRole,
  needsCustomerProfileCompletion,
  safeReturnTo,
} from "@/lib/auth/redirects";
import { LoadingState } from "@/components/shared/loading-state";

export function AuthCallback() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const providerError = searchParams.get("error");
  const returnTo = safeReturnTo(searchParams.get("returnTo"));
  const [message, setMessage] = useState<string | undefined>(() =>
    providerError === "access_denied"
      ? "Google sign-in was cancelled."
      : providerError
        ? "Google sign-in could not be completed."
        : undefined,
  );

  useEffect(() => {
    if (providerError) return;
    const controller = new AbortController();
    void authClient
      .getSession()
      .then(async ({ data }) => {
        if (!data) {
          router.replace("/login");
          return;
        }
        await refreshClientSession();
        try {
          const profile = await getCurrentProfile(controller.signal);
          if (needsCustomerProfileCompletion(profile)) {
            router.replace(completeProfilePath(returnTo));
            return;
          }
          router.replace(returnTo ?? dashboardForRole(profile.role));
        } catch (error) {
          if (
            error instanceof ApiError &&
            error.code === "PROFILE_SETUP_REQUIRED"
          ) {
            router.replace(
              returnTo
                ? `/complete-profile?returnTo=${encodeURIComponent(returnTo)}`
                : "/complete-profile",
            );
            return;
          }
          setMessage("We could not verify your account. Please sign in again.");
        }
      })
      .catch(() => {
        setMessage("Sign-in could not be completed. Please retry.");
      });
    return () => controller.abort();
  }, [router, providerError, returnTo]);

  if (message) {
    return (
      <div className="space-y-3" role="alert">
        <p>{message}</p>
        <a className="text-primary underline" href="/login">
          Return to sign in
        </a>
      </div>
    );
  }
  return <LoadingState label="Completing sign-in" />;
}
