"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { AlertCircle, RefreshCw } from "lucide-react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { StatusBadge } from "@/components/shared/status-badge";
import { ApiError } from "@/lib/api/client";
import { getLiveness, getReadiness } from "@/lib/api/health";

type CheckResult = {
  api: "available" | "unavailable";
  database: "connected" | "disconnected" | "unknown";
  checkedAt: string;
  error?: string;
};

async function checkConnection(signal: AbortSignal): Promise<CheckResult> {
  let api: CheckResult["api"] = "unavailable";
  try {
    await getLiveness(signal);
    api = "available";
    const readiness = await getReadiness(signal);
    return {
      api,
      database: readiness.database,
      checkedAt: new Date().toISOString(),
    };
  } catch (error) {
    return {
      api,
      database: "unknown",
      checkedAt: new Date().toISOString(),
      error:
        error instanceof ApiError
          ? error.message
          : "The connection check failed.",
    };
  }
}

export function ConnectionCheck() {
  const [result, setResult] = useState<CheckResult | null>(null);
  const [checking, setChecking] = useState(true);
  const controller = useRef<AbortController | null>(null);

  const startCheck = useCallback(() => {
    controller.current?.abort();
    const next = new AbortController();
    controller.current = next;
    void checkConnection(next.signal).then((check) => {
      if (!next.signal.aborted) {
        setResult(check);
        setChecking(false);
      }
    });
  }, []);

  useEffect(() => {
    startCheck();
    return () => controller.current?.abort();
  }, [startCheck]);

  function refresh() {
    setChecking(true);
    startCheck();
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Service status</CardTitle>
      </CardHeader>
      <CardContent className="space-y-5">
        <div aria-live="polite" className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="font-medium">Backend API</span>
            {checking ? (
              <StatusBadge>Checking</StatusBadge>
            ) : result?.api === "available" ? (
              <StatusBadge tone="success">Available</StatusBadge>
            ) : (
              <StatusBadge tone="destructive">Unavailable</StatusBadge>
            )}
          </div>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="font-medium">MongoDB readiness</span>
            {checking ? (
              <StatusBadge>Checking</StatusBadge>
            ) : result?.database === "connected" ? (
              <StatusBadge tone="success">Connected</StatusBadge>
            ) : result?.database === "disconnected" ? (
              <StatusBadge tone="warning">Disconnected</StatusBadge>
            ) : (
              <StatusBadge>Unknown</StatusBadge>
            )}
          </div>
          {result?.error && !checking && (
            <Alert variant="destructive">
              <AlertCircle />
              <AlertTitle>Connection check failed</AlertTitle>
              <AlertDescription>{result.error}</AlertDescription>
            </Alert>
          )}
        </div>
        <div className="flex flex-wrap items-center justify-between gap-3 border-t pt-4">
          <p className="text-sm text-muted-foreground">
            Last checked{" "}
            {result ? new Date(result.checkedAt).toLocaleString() : "never"}
          </p>
          <Button variant="outline" onClick={refresh} disabled={checking}>
            <RefreshCw
              className={checking ? "motion-safe:animate-spin" : undefined}
            />
            {checking ? "Checking" : "Check again"}
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
