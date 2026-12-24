"use client";

import Image from "next/image";
import Link from "next/link";
import { useCallback } from "react";
import { getCategory } from "@/lib/api/categories";
import { LoadingState } from "@/components/shared/loading-state";
import { EmptyState } from "@/components/shared/empty-state";
import { useResource } from "@/components/shared/use-resource";
import { Button } from "@/components/ui/button";

export function CategoryDetail({ id }: { id: string }) {
  const load = useCallback(
    (signal: AbortSignal) => getCategory(id, signal),
    [id],
  );
  const { data: category, error, loading, retry } = useResource(load);
  if (loading) return <LoadingState label="Loading category" />;
  if (error)
    return (
      <div className="space-y-3">
        <EmptyState title="Category unavailable" description={error} />
        <Button variant="outline" onClick={retry}>
          Try again
        </Button>
      </div>
    );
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
