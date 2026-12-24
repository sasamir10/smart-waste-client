"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { EmptyState } from "@/components/shared/empty-state";
import { LoadingState } from "@/components/shared/loading-state";
import { useCategoryPage } from "@/components/catalog/use-category-page";

export function CatalogBrowser() {
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [query, setQuery] = useState("");
  const { data, error, loading, retry } = useCategoryPage(page, query);
  return (
    <div className="space-y-6">
      <form
        className="flex max-w-lg gap-2"
        onSubmit={(event) => {
          event.preventDefault();
          setPage(1);
          setQuery(search.trim());
        }}
      >
        <Input
          aria-label="Search categories"
          placeholder="Search categories"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
        />
        <Button type="submit">Search</Button>
      </form>
      {loading ? (
        <LoadingState label="Loading categories" />
      ) : error ? (
        <Alert>
          <div className="space-y-2">
            <p role="alert">{error}</p>
            <Button variant="outline" onClick={retry}>
              Try again
            </Button>
          </div>
        </Alert>
      ) : !data?.data.length ? (
        <EmptyState
          title="No categories found"
          description="Try a different search or check back later."
        />
      ) : (
        <>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {data.data.map((category) => (
              <Card key={category.id} className="overflow-hidden">
                <Image
                  src={category.image.url}
                  alt=""
                  width={480}
                  height={240}
                  unoptimized
                  className="h-40 w-full object-cover"
                />
                <CardContent className="space-y-3 pt-4">
                  <h2 className="text-section-title font-semibold">
                    {category.name}
                  </h2>
                  <p className="text-sm text-muted-foreground">
                    {category.description}
                  </p>
                  {category.acceptedExamples.length > 0 && (
                    <p className="text-sm text-muted-foreground">
                      Accepted examples: {category.acceptedExamples.join(", ")}
                    </p>
                  )}
                  <p className="text-sm font-medium">
                    BDT {category.pricePerKg} / kg
                  </p>
                  <Link
                    className="text-sm font-medium text-primary underline"
                    href={"/waste-categories/" + category.id}
                  >
                    View details
                  </Link>
                </CardContent>
              </Card>
            ))}
          </div>
          <div className="flex items-center gap-3">
            <Button
              variant="outline"
              disabled={page <= 1}
              onClick={() => setPage(page - 1)}
            >
              Previous
            </Button>
            <span className="text-sm text-muted-foreground">
              Page {page} of {data.meta.totalPages}
            </span>
            <Button
              variant="outline"
              disabled={page >= data.meta.totalPages}
              onClick={() => setPage(page + 1)}
            >
              Next
            </Button>
          </div>
        </>
      )}
    </div>
  );
}
