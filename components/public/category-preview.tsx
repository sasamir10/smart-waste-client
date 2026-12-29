"use client";

import Link from "next/link";
import Image from "next/image";
import { useCategoryPage } from "@/components/catalog/use-category-page";
import { EmptyState } from "@/components/shared/empty-state";
import { LoadingState } from "@/components/shared/loading-state";
import { Button, ButtonLink } from "@/components/ui/button";

export function CategoryPreview() {
  const { data, error, loading, retry } = useCategoryPage(1, "");
  return (
    <section className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-widest text-primary">
            The catalog
          </p>
          <h2 className="mt-2 text-2xl font-semibold tracking-tight">
            Waste categories
          </h2>
        </div>
        <ButtonLink variant="outline" href="/waste-categories">
          View all categories
        </ButtonLink>
      </div>
      {loading ? (
        <LoadingState label="Loading categories" />
      ) : error ? (
        <div role="alert" className="space-y-2 rounded-xl border bg-card p-4">
          <p>{error}</p>
          <Button variant="outline" onClick={retry}>
            Try again
          </Button>
        </div>
      ) : !data?.data.length ? (
        <EmptyState title="No active categories yet" />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {data.data.slice(0, 3).map((category) => (
            <article
              key={category.id}
              className="overflow-hidden rounded-xl border bg-card shadow-card"
            >
              <Image
                src={category.image.url}
                alt=""
                width={480}
                height={240}
                unoptimized
                className="h-40 w-full object-cover"
              />
              <div className="space-y-2 p-4">
                <h3 className="text-lg font-semibold">{category.name}</h3>
                <p className="text-sm text-muted-foreground">
                  {category.description}
                </p>
                <p className="text-sm font-medium">
                  BDT {category.pricePerKg} / kg
                </p>
                <Link
                  className="text-sm font-medium text-primary underline"
                  href={"/waste-categories/" + category.id}
                >
                  Learn more
                </Link>
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
