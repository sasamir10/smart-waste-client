"use client";

import { useEffect, useState } from "react";
import { getCategories, type CategoryPage } from "@/lib/api/categories";

export function useCategoryPage(page: number, query: string) {
  const [result, setResult] = useState<{
    key: string;
    data?: CategoryPage;
    error?: string;
  } | null>(null);
  const [revision, setRevision] = useState(0);
  const key = JSON.stringify([page, query, revision]);
  useEffect(() => {
    const controller = new AbortController();
    getCategories(page, query, controller.signal)
      .then((data) => {
        if (!controller.signal.aborted) setResult({ key, data });
      })
      .catch((reason: unknown) => {
        if (!controller.signal.aborted)
          setResult({
            key,
            error:
              reason instanceof Error
                ? reason.message
                : "Categories could not be loaded.",
          });
      });
    return () => controller.abort();
  }, [page, query, key]);
  const current = result?.key === key ? result : null;
  return {
    data: current?.data ?? null,
    error: current?.error ?? null,
    loading: !current,
    retry: () => setRevision((value) => value + 1),
  };
}
