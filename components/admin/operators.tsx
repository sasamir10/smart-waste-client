"use client";

import { useCallback, useState } from "react";
import Link from "next/link";
import { getAdminRequests, getOperator, getOperators } from "@/lib/api/admin";
import { useResource } from "@/components/shared/use-resource";
import { PageHeader } from "@/components/shared/page-header";
import { EmptyState } from "@/components/shared/empty-state";
import { StatusBadge } from "@/components/shared/status-badge";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Pagination, ResultState } from "./common";

export function OperatorDirectory() {
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [query, setQuery] = useState("");
  const [active, setActive] = useState("");
  const load = useCallback(
    (signal: AbortSignal) =>
      getOperators(
        {
          page,
          limit: 20,
          q: query,
          isActive: active,
          sort: "createdAt",
          order: "desc",
        },
        signal,
      ),
    [page, query, active],
  );
  const result = useResource(load);
  return (
    <div className="space-y-5">
      <PageHeader
        title="Operators"
        description="View application profiles and assigned requests."
      />
      <form
        className="flex flex-wrap gap-3"
        onSubmit={(e) => {
          e.preventDefault();
          setQuery(search.trim());
          setPage(1);
        }}
      >
        <Input
          aria-label="Search Operator phone"
          placeholder="Search phone"
          className="max-w-xs"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <Button type="submit">Search</Button>
        <select
          aria-label="Operator status"
          className="rounded-lg border bg-card px-3"
          value={active}
          onChange={(e) => {
            setActive(e.target.value);
            setPage(1);
          }}
        >
          <option value="">All statuses</option>
          <option value="true">Active</option>
          <option value="false">Inactive</option>
        </select>
      </form>
      <ResultState {...result}>
        {!result.data?.data.length ? (
          <EmptyState title="No Operators found" />
        ) : (
          result.data.data.map((operator) => (
            <article
              key={operator.id}
              className="space-y-3 rounded-xl border bg-card p-4"
            >
              <div className="flex flex-wrap justify-between gap-2">
                <h2 className="font-semibold">
                  {operator.phone ?? "Phone unavailable"}
                </h2>
                <StatusBadge tone={operator.isActive ? "success" : "neutral"}>
                  {operator.isActive ? "Active" : "Inactive"}
                </StatusBadge>
              </div>
              <p className="break-all text-sm text-muted-foreground">
                {operator.id}
              </p>
              <Button
                variant="outline"
                render={<Link href={"/admin/operators/" + operator.id} />}
              >
                View details
              </Button>
            </article>
          ))
        )}
        <Pagination
          page={page}
          totalPages={result.data?.meta.totalPages ?? 0}
          onPage={setPage}
        />
      </ResultState>
    </div>
  );
}

export function OperatorDetail({ id }: { id: string }) {
  const load = useCallback(
    async (signal: AbortSignal) => {
      const [operator, requests] = await Promise.all([
        getOperator(id, signal),
        getAdminRequests({ operatorId: id, limit: 1 }, signal),
      ]);
      return { operator, count: requests.meta.total };
    },
    [id],
  );
  const result = useResource(load);
  return (
    <div className="space-y-5">
      <PageHeader
        title="Operator details"
        description="Application profile and assignment information."
      />
      <ResultState {...result}>
        {result.data && (
          <div className="space-y-3 rounded-xl border bg-card p-5">
            <p>Phone · {result.data.operator.phone ?? "Not provided"}</p>
            <p>
              Status · {result.data.operator.isActive ? "Active" : "Inactive"}
            </p>
            <p>Assigned requests · {result.data.count}</p>
            <Button
              variant="outline"
              render={<Link href={"/admin/requests?operatorId=" + id} />}
            >
              View assigned requests
            </Button>
          </div>
        )}
      </ResultState>
      <Link href="/admin/operators" className="text-primary underline">
        Back to Operators
      </Link>
    </div>
  );
}

export function OperatorPicker({
  value,
  onChange,
}: {
  value: string;
  onChange: (id: string) => void;
}) {
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [query, setQuery] = useState("");
  const load = useCallback(
    (signal: AbortSignal) =>
      getOperators(
        {
          page,
          limit: 10,
          q: query,
          isActive: "true",
          sort: "createdAt",
          order: "desc",
        },
        signal,
      ),
    [page, query],
  );
  const result = useResource(load);
  return (
    <div className="space-y-3 rounded-lg border p-3">
      <p className="text-sm font-medium">Choose an active Operator</p>
      <div className="flex gap-2">
        <Input
          aria-label="Find Operator by phone"
          placeholder="Search phone"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <Button
          type="button"
          variant="outline"
          onClick={() => {
            setQuery(search.trim());
            setPage(1);
          }}
        >
          Find
        </Button>
      </div>
      <ResultState {...result}>
        {!result.data?.data.length ? (
          <p className="text-sm text-muted-foreground">
            No active Operators found.
          </p>
        ) : (
          result.data.data.map((operator) => (
            <label
              key={operator.id}
              className="flex items-center gap-2 text-sm"
            >
              <input
                type="radio"
                name="operator-choice"
                checked={value === operator.id}
                onChange={() => onChange(operator.id)}
              />
              {operator.phone ?? operator.id}
            </label>
          ))
        )}
        <Pagination
          page={page}
          totalPages={result.data?.meta.totalPages ?? 0}
          onPage={setPage}
        />
      </ResultState>
      {value && (
        <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
          <span className="break-all">Selected · {value}</span>
          <Button type="button" variant="ghost" onClick={() => onChange("")}>
            Clear
          </Button>
        </div>
      )}
    </div>
  );
}
