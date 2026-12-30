"use client";

import { useEffect, useState, type ReactNode } from "react";
import { usePathname, useRouter } from "next/navigation";
import { ApiError } from "@/lib/api/client";
import { getCurrentProfile, type CurrentProfile } from "@/lib/api/auth";
import { authClient } from "@/lib/auth-client";
import {
  completeProfilePath,
  dashboardForRole,
  needsCustomerProfileCompletion,
} from "@/lib/auth/redirects";
import type { WorkspaceRole } from "@/lib/navigation/workspaces";
import { Button } from "@/components/ui/button";
import { LoadingState } from "@/components/shared/loading-state";

const expectedRole: Record<WorkspaceRole, CurrentProfile["role"]> = {
  admin: "ADMIN",
  operator: "OPERATOR",
  customer: "CUSTOMER",
};

export function WorkspaceGuard({
  role,
  children,
}: {
  role: WorkspaceRole;
  children: ReactNode;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const { data: session, isPending } = authClient.useSession();
  const [verification, setVerification] = useState<{
    pathname: string;
    state: "ready" | "error";
  }>();

  useEffect(() => {
    if (isPending) return;
    if (!session) {
      router.replace(`/login?returnTo=${encodeURIComponent(pathname)}`);
      return;
    }

    const controller = new AbortController();
    void getCurrentProfile(controller.signal)
      .then((profile) => {
        if (profile.role !== expectedRole[role]) {
          router.replace(dashboardForRole(profile.role));
          return;
        }
        if (needsCustomerProfileCompletion(profile)) {
          router.replace(completeProfilePath(pathname));
          return;
        }
        setVerification({ pathname, state: "ready" });
      })
      .catch((error: unknown) => {
        if (controller.signal.aborted) return;
        if (
          error instanceof ApiError &&
          error.code === "PROFILE_SETUP_REQUIRED"
        ) {
          router.replace(
            `/complete-profile?returnTo=${encodeURIComponent(pathname)}`,
          );
          return;
        }
        if (
          error instanceof ApiError &&
          (error.status === 401 || error.code === "ACCOUNT_INACTIVE")
        ) {
          router.replace("/login");
          return;
        }
        setVerification({ pathname, state: "error" });
      });

    return () => controller.abort();
  }, [isPending, pathname, role, router, session]);

  const currentVerification =
    verification?.pathname === pathname ? verification.state : undefined;
  if (isPending || !session || !currentVerification) {
    return <LoadingState label="Verifying your workspace access" />;
  }
  if (currentVerification === "error") {
    return (
      <div className="mx-auto max-w-xl space-y-4 p-6" role="alert">
        <p>We could not verify access to this workspace.</p>
        <Button onClick={() => router.refresh()}>Try again</Button>
      </div>
    );
  }
  return children;
}
