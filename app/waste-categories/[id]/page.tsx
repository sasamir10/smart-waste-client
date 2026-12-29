import { CategoryDetail } from "@/components/catalog/category-detail";
import { PublicShell } from "@/components/public/public-shell";
import { ButtonLink } from "@/components/ui/button";

export default async function CategoryPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return (
    <PublicShell>
    <div className="mx-auto max-w-3xl space-y-5 px-5 py-10 sm:px-8">
      <CategoryDetail id={id} />
      <ButtonLink href="/dashboard/request-pickup">Request Pickup</ButtonLink>
    </div>
    </PublicShell>
  );
}
