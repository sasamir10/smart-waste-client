"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { getCategory, type Category } from "@/lib/api/categories";
import { LoadingState } from "@/components/shared/loading-state";
import { EmptyState } from "@/components/shared/empty-state";

export function CategoryDetail({ id }: { id: string }) {
  const [category, setCategory] = useState<Category | null>(null);
  const [error, setError] = useState<string | null>(null);
  useEffect(() => {
    const controller = new AbortController();
    getCategory(id, controller.signal)
      .then((data) => {
        if (!controller.signal.aborted) setCategory(data);
      })
      .catch((reason: unknown) => {
        if (!controller.signal.aborted)
          setError(
            reason instanceof Error
              ? reason.message
              : "Category could not be loaded.",
          );
      });
    return () => controller.abort();
  }, [id]);
  if (error)
    return <EmptyState title="Category unavailable" description={error} />;
  if (!category) return <LoadingState label="Loading category" />;
  return (
    <article className="space-y-4">
      <Link href="/waste-categories" className="text-sm text-primary underline">
        Back to categories
      </Link>
      <Image
        src={category.image.url}
        alt=""
        width={720}
        height={360}
        unoptimized
        className="max-h-80 w-full rounded-xl object-cover"
      />
      <h1 className="text-page-title font-semibold">{category.name}</h1>
      <p className="text-muted-foreground">{category.description}</p>
      <p className="font-medium">BDT {category.pricePerKg} / kg</p>
      <h2 className="text-section-title font-semibold">Accepted examples</h2>
      <ul className="list-disc space-y-1 pl-5">
        {category.acceptedExamples.map((example) => (
          <li key={example}>{example}</li>
        ))}
      </ul>
    </article>
  );
}
