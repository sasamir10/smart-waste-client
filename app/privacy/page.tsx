import type { Metadata } from "next";
import Link from "next/link";
import { PublicShell } from "@/components/public/public-shell";

export const metadata: Metadata = {
  title: "Privacy Policy",
};

export default function PrivacyPage() {
  return (
    <PublicShell>
      <article className="animate-ecoloop-enter mx-auto max-w-3xl space-y-6 px-5 py-12 sm:px-8">
        <header className="space-y-3 rounded-2xl border bg-card p-6 shadow-card sm:p-8">
          <p className="inline-flex rounded-full bg-warning-surface px-3 py-1 text-xs font-medium text-warning">
            Draft for owner review
          </p>
          <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">
            Privacy Policy
          </h1>
          <p className="text-sm leading-relaxed text-muted-foreground">
            How EcoLoop handles profile, pickup request, payment, and recycling
            records.
          </p>
        </header>
        <section className="space-y-4 rounded-2xl border bg-card p-6 leading-relaxed text-foreground shadow-card sm:p-8">
          <p>
            Collection requests use profile contact information, pickup details
            and selected waste categories to support the collection process.
          </p>
          <p>
            Payment and recycling records are associated with the relevant
            request. The final policy, including retention and contact
            arrangements, requires owner approval.
          </p>
        </section>
        <nav aria-label="Legal navigation" className="flex flex-wrap gap-4 text-sm">
          <Link className="font-medium text-primary underline-offset-4 hover:underline" href="/terms">
            Terms and Conditions
          </Link>
          <Link className="font-medium text-muted-foreground underline-offset-4 hover:text-foreground hover:underline" href="/about">
            About EcoLoop
          </Link>
        </nav>
      </article>
    </PublicShell>
  );
}
