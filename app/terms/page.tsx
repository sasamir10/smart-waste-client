import { PublicShell } from "@/components/public/public-shell";

export default function TermsPage() {
  return (
    <PublicShell>
      <article className="mx-auto max-w-3xl space-y-4 px-5 py-12 sm:px-8">
        <p className="text-sm font-medium text-warning">
          Draft for owner review
        </p>
        <h1 className="text-4xl font-semibold">Terms and Conditions</h1>
        <p>
          Customers provide pickup details and estimated quantities when
          requesting collection. The final fee is calculated from actual
          collected quantities and the unit prices saved with the request.
        </p>
        <p>
          Cancellation is available before collection in eligible request
          states. Final service terms require owner approval.
        </p>
      </article>
    </PublicShell>
  );
}
