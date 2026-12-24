import { CategoryDetail } from "@/components/catalog/category-detail";
import { PublicShell } from "@/components/public/public-shell";
import Link from "next/link";
import { Button } from "@/components/ui/button";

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
      <Button render={<Link href="/dashboard/request-pickup" />}>Request Pickup</Button>
    </div>
    </PublicShell>
  );
}
