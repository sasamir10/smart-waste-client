import { PublicShell } from "@/components/public/public-shell";

export default function PrivacyPage() {
  return (
    <PublicShell>
      <article className="mx-auto max-w-3xl space-y-4 px-5 py-12 sm:px-8">
        <p className="text-sm font-medium text-warning">
          Draft for owner review
        </p>
        <h1 className="text-4xl font-semibold">Privacy Policy</h1>
        <p>
          Collection requests use profile contact information, pickup details
          and selected waste categories to support the collection process.
        </p>
        <p>
          Payment and recycling records are associated with the relevant
          request. The final policy, including retention and contact
          arrangements, requires owner approval.
        </p>
      </article>
    </PublicShell>
  );
}
