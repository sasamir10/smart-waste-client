import { CategoryDetail } from "@/components/catalog/category-detail";

export default async function CategoryPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return (
    <main className="mx-auto max-w-3xl px-5 py-10 sm:px-8">
      <CategoryDetail id={id} />
    </main>
  );
}
