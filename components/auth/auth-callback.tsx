"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { ApiError } from "@/lib/api/client";
import { getCurrentProfile } from "@/lib/api/auth";
import { authClient } from "@/lib/auth-client";
import { dashboardForRole } from "@/lib/auth/redirects";
import { LoadingState } from "@/components/shared/loading-state";

export function AuthCallback() {
  const router = useRouter();
  const [message, setMessage] = useState<string>();

  useEffect(() => {
    const controller = new AbortController();
    void authClient
      .getSession()
      .then(async ({ data }) => {
        if (!data) {
          router.replace("/login");
          return;
        }
        try {
          const profile = await getCurrentProfile(controller.signal);
          router.replace(dashboardForRole(profile.role));
        } catch (error) {
          if (
            error instanceof ApiError &&
            error.code === "PROFILE_SETUP_REQUIRED"
          ) {
            router.replace("/complete-profile");
            return;
          }
          setMessage("We could not verify your account. Please sign in again.");
        }
      })
      .catch(() => {
        setMessage("Sign-in could not be completed. Please retry.");
      });
    return () => controller.abort();
  }, [router]);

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
