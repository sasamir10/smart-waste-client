import Link from "next/link";
import { PublicShell } from "@/components/public/public-shell";
import { ButtonLink } from "@/components/ui/button";

export default function NotFound() {
  return (
    <PublicShell>
      <section className="animate-ecoloop-enter mx-auto max-w-xl px-5 py-20 text-center sm:px-8">
        <div className="space-y-5 rounded-2xl border bg-card p-8 shadow-card">
          <p className="text-xs font-semibold tracking-widest text-primary uppercase">
            404 · Page not found
          </p>
          <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">
            We couldn&apos;t find that page
          </h1>
          <p className="text-sm leading-relaxed text-muted-foreground">
            The page may have been moved or the link may be out of date. Return
            to EcoLoop home or browse our waste collection services.
          </p>
          <div className="flex flex-wrap justify-center gap-3 pt-2">
            <ButtonLink href="/">Go to Home</ButtonLink>
            <Link
              href="/services"
              className="inline-flex h-10 items-center justify-center rounded-lg border px-4 text-sm font-medium transition-colors hover:bg-muted focus-visible:outline-2 focus-visible:outline-ring"
            >
              Explore Services
            </Link>
          </div>
        </div>
      </section>
    </PublicShell>
  );
}
