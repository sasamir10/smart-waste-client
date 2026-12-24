"use client";

import { useEffect, useState } from "react";

export function useResource<T>(load: (signal: AbortSignal) => Promise<T>) {
  const [result, setResult] = useState<{
    load: typeof load;
    revision: number;
    data?: T;
    error?: string;
  } | null>(null);
  const [revision, setRevision] = useState(0);
  useEffect(() => {
    const controller = new AbortController();
    load(controller.signal)
      .then((data) => {
        if (!controller.signal.aborted) setResult({ load, revision, data });
      })
      .catch((reason: unknown) => {
        if (!controller.signal.aborted)
          setResult({
            load,
            revision,
            error:
              reason instanceof Error ? reason.message : "Unable to load data.",
          });
      });
    return () => controller.abort();
  }, [load, revision]);
  const current =
    result?.load === load && result.revision === revision ? result : null;
  return {
    data: current?.data,
    error: current?.error,
    loading: !current,
    retry: () => setRevision((n) => n + 1),
  };
}
