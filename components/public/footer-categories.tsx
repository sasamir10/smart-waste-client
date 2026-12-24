"use client";

import Link from "next/link";
import { useCategoryPage } from "@/components/catalog/use-category-page";

export function FooterCategories() {
  const { data } = useCategoryPage(1, "");
  return (
    <div className="grid gap-2 text-sm text-muted-foreground">
      <Link href="/waste-categories">All waste categories</Link>
      {data?.data.slice(0, 3).map((category) => (
        <Link key={category.id} href={"/waste-categories/" + category.id}>
          {category.name}
        </Link>
      ))}
    </div>
  );
}
