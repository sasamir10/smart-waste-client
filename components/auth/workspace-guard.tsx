"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { usePathname, useRouter } from "next/navigation";
import { getCurrentProfile } from "@/lib/api/auth";
import { authClient } from "@/lib/auth-client";
import {
  decideProfileError,
  decideProfileSuccess,
  decideSessionState,
} from "@/lib/auth/guard-state";
import type { WorkspaceRole } from "@/lib/navigation/workspaces";
import { Button } from "@/components/ui/button";
import { LoadingState } from "@/components/shared/loading-state";

type VerificationState =
  | { identityId: string; role: WorkspaceRole; status: "ready" }
  | { identityId: string; role: WorkspaceRole; status: "error"; message: string };

export function WorkspaceGuard({
  role,
  children,
}: {
  role: WorkspaceRole;
  children: ReactNode;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const {
    data: session,
    isPending,
    error: sessionError,
    refetch,
  } = authClient.useSession();
  const [verification, setVerification] = useState<VerificationState>();
  const [retryNonce, setRetryNonce] = useState(0);
  const requestSeq = useRef(0);

  const sessionUserId = session?.user?.id;

  useEffect(() => {
    if (isPending) return;

    const sessionDecision = decideSessionState({
      session,
      sessionError,
      pathname,
    });
    if (sessionDecision) {
      if (sessionDecision.type === "redirect") {
        router.replace(sessionDecision.to);
      }
      return;
    }

    const identityId = session!.user.id;
    const seq = ++requestSeq.current;
    const controller = new AbortController();

    void getCurrentProfile(controller.signal)
      .then((profile) => {
        if (controller.signal.aborted || seq !== requestSeq.current) return;
        const decision = decideProfileSuccess(profile, role, pathname);
        if (decision.type === "redirect") {
          router.replace(decision.to);
          return;
        }
        if (decision.type === "ready") {
          setVerification({ identityId, role, status: "ready" });
        }
      })
      .catch((error: unknown) => {
        if (controller.signal.aborted || seq !== requestSeq.current) return;
        const decision = decideProfileError(error, pathname);
        if (decision.type === "redirect") {
          router.replace(decision.to);
          return;
        }
        setVerification((prev) =>
          prev?.identityId === identityId &&
          prev?.role === role &&
          prev?.status === "ready"
            ? prev
            : {
                identityId,
                role,
                status: "error",
                message:
                  decision.type === "error"
                    ? decision.message
                    : "We could not verify access to this workspace.",
              },
        );
      });

    return () => controller.abort();
  }, [isPending, pathname, retryNonce, role, router, session, sessionError]);

  if (isPending) {
    return <LoadingState label="Verifying your workspace access" />;
  }

  if (!sessionUserId) {
    if (sessionError) {
      return (
        <div className="mx-auto max-w-xl space-y-4 p-6" role="alert">
          <p>
            Authentication service is temporarily unavailable. Please retry.
          </p>
          <Button
            onClick={() => {
              void refetch();
              setRetryNonce((n) => n + 1);
            }}
          >
            Try again
          </Button>
        </div>
      );
    }
    return <LoadingState label="Redirecting to sign in" />;
  }

  const activeVerification =
    verification?.identityId === sessionUserId && verification?.role === role
      ? verification
      : undefined;

  if (!activeVerification) {
    return <LoadingState label="Verifying your workspace access" />;
  }

  if (activeVerification.status === "error") {
    return (
      <div className="mx-auto max-w-xl space-y-4 p-6" role="alert">
        <p>{activeVerification.message}</p>
        <Button onClick={() => setRetryNonce((n) => n + 1)}>Try again</Button>
      </div>
    );
  }

  return children;
}
