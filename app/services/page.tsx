import { PublicShell } from "@/components/public/public-shell";
import { CatalogBrowser } from "@/components/catalog/catalog-browser";
import { CollectionProcess } from "@/components/public/process";
import { ButtonLink } from "@/components/ui/button";

export default function ServicesPage() {
  return (
    <PublicShell>
      <div className="mx-auto max-w-7xl space-y-12 px-5 py-12 sm:px-8">
        <section className="space-y-4 rounded-2xl border bg-card p-6 sm:p-10">
          <p className="text-xs font-semibold uppercase tracking-widest text-primary">
            Collection services
          </p>
          <h1 className="text-4xl font-semibold tracking-tight">
            Explore available collection categories
          </h1>
          <p className="max-w-2xl text-muted-foreground">
            Browse the active catalog for accepted materials and current prices.
            Select multiple categories when preparing a pickup request.
          </p>
          <ButtonLink href="/dashboard/request-pickup">
            Request Pickup
          </ButtonLink>
        </section>
        <CatalogBrowser />
        <CollectionProcess />
      </div>
    </PublicShell>
  );
}
