"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { authClient } from "@/lib/auth-client";
import { getCurrentProfile, type CurrentProfile } from "@/lib/api/auth";
import { dashboardForRole } from "@/lib/auth/redirects";
import { PublicShell } from "@/components/public/public-shell";
import { LoadingState } from "@/components/shared/loading-state";
import { ButtonLink } from "@/components/ui/button";
import { AccountSecurityCard } from "@/components/auth/account-security-card";

export default function AccountPage() {
  const { data: session, isPending } = authClient.useSession();
  const [profile, setProfile] = useState<CurrentProfile | null>(null);

  useEffect(() => {
    if (!session?.user?.id) return;
    const controller = new AbortController();
    void getCurrentProfile(controller.signal)
      .then((loaded) => {
        if (!controller.signal.aborted) setProfile(loaded);
      })
      .catch(() => undefined);
    return () => controller.abort();
  }, [session?.user?.id]);

  return (
    <PublicShell>
      <section className="mx-auto max-w-2xl space-y-6 px-5 py-12">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h1 className="text-3xl font-semibold">Account profile</h1>
          {profile && (
            <Link
              href={dashboardForRole(profile.role)}
              className="text-sm font-medium text-primary underline underline-offset-4"
            >
              Back to workspace
            </Link>
          )}
        </div>
        {isPending ? (
          <LoadingState label="Loading profile" />
        ) : session ? (
          <>
            <div className="space-y-1.5 rounded-xl border bg-card p-5 shadow-card">
              <p className="font-medium">{session.user.name}</p>
              <p className="text-sm text-muted-foreground">
                {session.user.email}
              </p>
              {profile && (
                <p className="text-xs font-medium text-primary">
                  Role: {profile.role}
                </p>
              )}
            </div>
            <AccountSecurityCard />
          </>
        ) : (
          <ButtonLink href="/login">
            Log in to view your profile
          </ButtonLink>
        )}
      </section>
    </PublicShell>
  );
}
