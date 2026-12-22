import type { Metadata } from "next";
import { ConnectionCheck } from "@/components/dev/connection-check";
import { PageHeader } from "@/components/shared/page-header";

export const metadata: Metadata = {
  title: "Connection Check | Smart Waste Platform",
};

export default function ConnectionCheckPage() {
  return (
    <main className="mx-auto min-h-dvh w-full max-w-2xl space-y-6 px-4 py-10 sm:px-6 sm:py-16">
      <PageHeader
        title="Connection Check"
        description="Check the live API and database readiness for this development environment."
      />
      <ConnectionCheck />
    </main>
  );
}
