"use client";

import Link from "next/link";
import { useEffect } from "react";
import { Button } from "@/components/ui/button";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("Application error boundary caught:", error);
  }, [error]);

  return (
    <main className="mx-auto flex min-h-dvh max-w-xl items-center px-5 py-16 sm:px-8">
      <div className="animate-ecoloop-enter w-full space-y-5 rounded-2xl border bg-card p-8 text-center shadow-card">
        <p className="text-xs font-semibold tracking-widest text-destructive uppercase">
          Something went wrong
        </p>
        <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">
          We ran into an unexpected error
        </h1>
        <p className="text-sm leading-relaxed text-muted-foreground">
          Please try again, or return to the EcoLoop homepage if the issue
          persists.
        </p>
        <div className="flex flex-wrap justify-center gap-3 pt-2">
          <Button type="button" onClick={reset}>
            Try again
          </Button>
          <Link
            href="/"
            className="inline-flex h-10 items-center justify-center rounded-lg border px-4 text-sm font-medium transition-colors hover:bg-muted focus-visible:outline-2 focus-visible:outline-ring"
          >
            Back to Home
          </Link>
        </div>
      </div>
    </main>
  );
}
