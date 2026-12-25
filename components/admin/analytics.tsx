"use client";

import { useCallback, type FormEvent } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { getAnalytics } from "@/lib/api/analytics";
import { useResource } from "@/components/shared/use-resource";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ResultState } from "./common";

function Bars({
  title,
  rows,
  unit,
}: {
  title: string;
  rows: { label: string; value: string }[];
  unit: string;
}) {
  const max = Math.max(
    0,
    ...rows.map((row) => Number(row.value)).filter(Number.isFinite),
  );
  return (
    <section className="space-y-3 rounded-xl border bg-card p-5">
      <h3 className="font-semibold">{title}</h3>
      {!rows.length ? (
        <p className="text-sm text-muted-foreground">
          No records in this period.
        </p>
      ) : (
        rows.map((row, index) => (
          <div key={row.label + index} className="space-y-1">
            <div className="flex justify-between gap-3 text-sm">
              <span>{row.label}</span>
              <span className="tabular-nums">
                {row.value} {unit}
              </span>
            </div>
            <div
              className="h-2 overflow-hidden rounded-full bg-muted"
              aria-hidden="true"
            >
              <div
                className="h-full rounded-full bg-primary"
                style={{
                  width: `${max ? Math.max(0, (Number(row.value) / max) * 100) : 0}%`,
                }}
              />
            </div>
          </div>
        ))
      )}
    </section>
  );
}

export function AdminAnalytics() {
  const params = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();
  const from = params.get("from") ?? "";
  const to = params.get("to") ?? "";
  const load = useCallback(
    (signal: AbortSignal) => getAnalytics(from, to, signal),
    [from, to],
  );
  const result = useResource(load);
  const data = result.data;

  function apply(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const next = new URLSearchParams(params.toString());
    for (const key of ["from", "to"]) {
      const value = String(form.get(key) ?? "");
      if (value) next.set(key, value);
      else next.delete(key);
    }
    router.replace(pathname + (next.size ? "?" + next : ""), { scroll: false });
  }

  return (
    <section className="space-y-4">
      <h2 className="text-2xl font-semibold">Platform reporting</h2>
      <form
        key={`${from}/${to}/${data?.range.from ?? ""}/${data?.range.to ?? ""}`}
        onSubmit={apply}
        className="flex flex-wrap items-end gap-3 rounded-xl border bg-card p-4"
      >
        <label className="space-y-1 text-sm">
          From
          <Input
            type="date"
            name="from"
            defaultValue={from || data?.range.from || ""}
            required
          />
        </label>
        <label className="space-y-1 text-sm">
          To
          <Input
            type="date"
            name="to"
            defaultValue={to || data?.range.to || ""}
            required
          />
        </label>
        <Button type="submit">Apply dates</Button>
        <Button
          type="button"
          variant="outline"
          onClick={() => router.replace(pathname, { scroll: false })}
        >
          Default period
        </Button>
      </form>
      <p className="text-sm text-muted-foreground">
        Dates use Asia/Dhaka. Requests use submission dates, collections use
        collection dates, and revenue uses verification dates.
      </p>
      <ResultState {...result}>
        {data && (
          <>
            <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
              {[
                ["Customers", data.platform.customers],
                ["Active Operators", data.platform.activeOperators],
                ["Categories", data.platform.categories],
                ["Areas", data.platform.areas],
                ["Centers", data.platform.centers],
                ["Submitted requests", data.requests.total],
                ["Pending payment requests", data.requests.pendingPayments],
                ["Collections recorded", data.collections.total],
                ["Collected weight", data.collections.kg + " kg"],
                ["Verified revenue", "BDT " + data.revenue.amount],
                ["Pending recycling", data.recycling.pending],
                ["Recyclable", data.recycling.recyclableKg + " kg"],
                ["Non-recyclable", data.recycling.nonRecyclableKg + " kg"],
                ["Processed records", data.recycling.count],
                ["Successful payments", data.revenue.count],
              ].map(([label, value]) => (
                <article key={label} className="rounded-xl border bg-card p-4">
                  <p className="text-sm text-muted-foreground">{label}</p>
                  <p className="mt-1 text-xl font-semibold">{value}</p>
                </article>
              ))}
            </div>
            <div className="grid gap-4 lg:grid-cols-2">
              <Bars
                title="Request status"
                rows={data.requests.statuses.map((r) => ({
                  label: r.status,
                  value: String(r.count),
                }))}
                unit="requests"
              />
              <Bars
                title="Monthly collected weight"
                rows={data.collections.monthly.map((r) => ({
                  label: r.month,
                  value: r.kg,
                }))}
                unit="kg"
              />
              <Bars
                title="Monthly completed requests"
                rows={data.collections.completedMonthly.map((r) => ({
                  label: r.month,
                  value: String(r.count),
                }))}
                unit="requests"
              />
              <Bars
                title="Monthly verified revenue"
                rows={data.revenue.monthly.map((r) => ({
                  label: r.month,
                  value: r.amount,
                }))}
                unit="BDT"
              />
              <Bars
                title="Collected weight by category"
                rows={data.collections.categories.map((r) => ({
                  label: r.name,
                  value: r.kg,
                }))}
                unit="kg"
              />
              <Bars
                title="Payment attempts"
                rows={data.revenue.attempts.map((r) => ({
                  label: r.status,
                  value: String(r.count),
                }))}
                unit="attempts"
              />
              <Bars
                title="Requests by area"
                rows={data.requests.areas.map((r) => ({
                  label: r.id,
                  value: String(r.count),
                }))}
                unit="requests"
              />
              <Bars
                title="Verified revenue by payment method"
                rows={data.revenue.providers.map((r) => ({
                  label: r.method,
                  value: r.amount,
                }))}
                unit="BDT"
              />
            </div>
            <section className="space-y-3 rounded-xl border bg-card p-5">
              <h3 className="font-semibold">Category collection trends</h3>
              {!data.collections.trends.length ? (
                <p className="text-sm text-muted-foreground">
                  No category collections in this period.
                </p>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-sm">
                    <thead>
                      <tr>
                        <th>Month</th>
                        <th>Category snapshot</th>
                        <th>Weight</th>
                      </tr>
                    </thead>
                    <tbody>
                      {data.collections.trends.map((r) => (
                        <tr
                          key={`${r.month}/${r.id}/${r.name}`}
                          className="border-t"
                        >
                          <td className="py-2">{r.month}</td>
                          <td>{r.name}</td>
                          <td>{r.kg} kg</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </section>
            <section className="space-y-3 rounded-xl border bg-card p-5">
              <h3 className="font-semibold">Area collection performance</h3>
              {!data.collections.areas.length ? (
                <p className="text-sm text-muted-foreground">
                  No collections in this period.
                </p>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-sm">
                    <thead>
                      <tr>
                        <th className="p-2">Area</th>
                        <th>Collected</th>
                        <th>Completed</th>
                        <th>Completion rate</th>
                        <th>Weight</th>
                      </tr>
                    </thead>
                    <tbody>
                      {data.collections.areas.map((r) => (
                        <tr key={r.id} className="border-t">
                          <td className="p-2">{r.name ?? r.id}</td>
                          <td>{r.count}</td>
                          <td>{r.completed}</td>
                          <td>
                            {r.count
                              ? ((100 * r.completed) / r.count).toFixed(1)
                              : "0"}
                            %
                          </td>
                          <td>{r.kg} kg</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </section>
            <section className="space-y-3 rounded-xl border bg-card p-5">
              <h3 className="font-semibold">Recycling by center</h3>
              {!data.recycling.centers.length ? (
                <p className="text-sm text-muted-foreground">
                  No processed records in this period.
                </p>
              ) : (
                data.recycling.centers.map((r) => (
                  <p key={r.id ?? "none"} className="break-all text-sm">
                    {r.name ?? r.id ?? "No center"} · {r.count} records · {r.kg}{" "}
                    kg
                  </p>
                ))
              )}
            </section>
          </>
        )}
      </ResultState>
    </section>
  );
}
