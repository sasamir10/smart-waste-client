"use client";

import Link from "next/link";
import { authClient } from "@/lib/auth-client";
import { PublicShell } from "@/components/public/public-shell";
import { LoadingState } from "@/components/shared/loading-state";
import { Button } from "@/components/ui/button";

export default function AccountPage() {
  const { data: session, isPending } = authClient.useSession();
  return (
    <PublicShell>
      <section className="mx-auto max-w-xl space-y-4 px-5 py-12">
        <h1 className="text-3xl font-semibold">Account profile</h1>
        {isPending ? (
          <LoadingState label="Loading profile" />
        ) : session ? (
          <div className="space-y-2 rounded-xl border bg-card p-5">
            <p className="font-medium">{session.user.name}</p>
            <p className="text-sm text-muted-foreground">
              {session.user.email}
            </p>
          </div>
        ) : (
          <Button render={<Link href="/login" />}>
            Log in to view your profile
          </Button>
        )}
      </section>
    </PublicShell>
  );
}
