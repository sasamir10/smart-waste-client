"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Leaf, Menu } from "lucide-react";
import { authClient } from "@/lib/auth-client";
import { getCurrentProfile, type CurrentProfile } from "@/lib/api/auth";
import { Button, ButtonLink } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";

const links = [
  { href: "/", label: "Home" },
  { href: "/about", label: "About Us" },
  { href: "/services", label: "Services" },
  { href: "/waste-categories", label: "Waste Categories" },
];

export function PublicNavigation() {
  const pathname = usePathname();
  const router = useRouter();
  const { data: session, isPending } = authClient.useSession();
  const [profile, setProfile] = useState<CurrentProfile | null>(null);
  const [error, setError] = useState("");
  const identity = session?.user.id;
  useEffect(() => {
    if (!identity) return;
    let cancelled = false;
    const controller = new AbortController();
    getCurrentProfile(controller.signal)
      .then((result) => {
        if (!cancelled && !controller.signal.aborted) setProfile(result);
      })
      .catch(() => {
        // Keep existing profile state on transient errors; signOut clears it.
      });
    return () => {
      cancelled = true;
      controller.abort();
    };
  }, [identity]);

  const dashboard =
    profile?.role === "ADMIN"
      ? "/admin/dashboard"
      : profile?.role === "OPERATOR"
        ? "/operator/dashboard"
        : "/dashboard";
  async function signOut() {
    setError("");
    try {
      const result = await authClient.signOut();
      if (result.error) throw new Error("Sign out failed. Please try again.");
      setProfile(null);
      router.refresh();
    } catch {
      setError("Sign out failed. Please try again.");
    }
  }
  const navigation = links.map(({ href, label }) => (
    <Link
      key={href}
      href={href}
      aria-current={pathname === href ? "page" : undefined}
      className={
        pathname === href
          ? "font-semibold text-primary"
          : "text-muted-foreground hover:text-foreground"
      }
    >
      {label}
    </Link>
  ));
  const actions = isPending ? (
    <Skeleton
      aria-label="Checking session"
      className="h-9 w-28 rounded-lg motion-reduce:animate-none"
    />
  ) : session ? (
    <>
      <Link className="text-sm font-medium text-primary" href={dashboard}>
        Dashboard
      </Link>
      <details className="relative">
        <summary className="cursor-pointer rounded-lg border px-3 py-2 text-sm font-medium">
          {session.user.name || "Account"}
        </summary>
        <div className="z-10 mt-2 w-56 space-y-2 rounded-xl border bg-card p-3 shadow-raised lg:absolute lg:right-0">
          <p className="break-words text-xs text-muted-foreground">
            {session.user.email}
          </p>
          <Link
            className="block text-sm text-primary underline"
            href={
              profile?.role === "CUSTOMER" ? "/dashboard/profile" : "/profile"
            }
          >
            Profile
          </Link>
          <Button variant="outline" onClick={signOut}>
            Sign out
          </Button>
        </div>
      </details>
    </>
  ) : (
    <>
      <ButtonLink variant="ghost" href="/login">
        Log in
      </ButtonLink>
      <ButtonLink href="/register">Register</ButtonLink>
    </>
  );
  return (
    <header className="sticky top-0 z-30 border-b bg-card/95 backdrop-blur">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-5 py-3 sm:px-8">
        <Link
          href="/"
          className="flex items-center gap-2.5 rounded-sm font-semibold tracking-tight focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
        >
          <span
            className="flex size-10 items-center justify-center rounded-xl bg-primary text-primary-foreground"
            aria-hidden="true"
          >
            <Leaf className="size-5" />
          </span>
          <span>EcoLoop</span>
        </Link>
        <nav
          aria-label="Main navigation"
          className="hidden items-center gap-6 text-sm lg:flex"
        >
          {navigation}
        </nav>
        <div className="hidden items-center gap-3 lg:flex">{actions}</div>
        <details className="relative lg:hidden">
          <summary className="flex cursor-pointer list-none items-center gap-2 rounded-lg border px-3 py-2 text-sm">
            <Menu className="size-4" /> Menu
          </summary>
          <nav
            aria-label="Mobile navigation"
            className="absolute right-0 mt-2 flex w-52 flex-col items-start gap-4 rounded-xl border bg-card p-4 text-sm shadow-raised"
          >
            {navigation}
            {actions}
          </nav>
        </details>
      </div>
      {error && (
        <p role="alert" className="px-5 pb-3 text-sm text-destructive">
          {error}
        </p>
      )}
    </header>
  );
}
