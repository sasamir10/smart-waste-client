import { CatalogBrowser } from "@/components/catalog/catalog-browser";
import { PageHeader } from "@/components/shared/page-header";

export default function CategoriesPage() {
  return (
    <main className="mx-auto max-w-6xl space-y-8 px-5 py-10 sm:px-8">
      <PageHeader
        title="Waste categories"
        description="Explore accepted materials and current collection prices."
      />
      <CatalogBrowser />
    </main>
  );
}
