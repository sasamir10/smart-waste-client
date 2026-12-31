import type { Metadata } from "next";
import Link from "next/link";
import { PublicShell } from "@/components/public/public-shell";

export const metadata: Metadata = {
  title: "Terms and Conditions",
};

export default function TermsPage() {
  return (
    <PublicShell>
      <article className="animate-ecoloop-enter mx-auto max-w-3xl space-y-6 px-5 py-12 sm:px-8">
        <header className="space-y-3 rounded-2xl border bg-card p-6 shadow-card sm:p-8">
          <p className="inline-flex rounded-full bg-warning-surface px-3 py-1 text-xs font-medium text-warning">
            Draft for owner review
          </p>
          <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">
            Terms and Conditions
          </h1>
          <p className="text-sm leading-relaxed text-muted-foreground">
            Service terms for EcoLoop waste collection requests, fee
            calculation, and cancellations.
          </p>
        </header>
        <section className="space-y-4 rounded-2xl border bg-card p-6 leading-relaxed text-foreground shadow-card sm:p-8">
          <p>
            Customers provide pickup details and estimated quantities when
            requesting collection. The final fee is calculated from actual
            collected quantities and the unit prices saved with the request.
          </p>
          <p>
            Cancellation is available before collection in eligible request
            states. Final service terms require owner approval.
          </p>
        </section>
        <nav aria-label="Legal navigation" className="flex flex-wrap gap-4 text-sm">
          <Link className="font-medium text-primary underline-offset-4 hover:underline" href="/privacy">
            Privacy Policy
          </Link>
          <Link className="font-medium text-muted-foreground underline-offset-4 hover:text-foreground hover:underline" href="/services">
            Explore Services
          </Link>
        </nav>
      </article>
    </PublicShell>
  );
}
