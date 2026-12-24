"use client";

import { useCallback, useState } from "react";
import Link from "next/link";
import {
  createOperator,
  getAdminRequests,
  getOperator,
  getOperators,
  setOperatorActivity,
} from "@/lib/api/admin";
import { useResource } from "@/components/shared/use-resource";
import { PageHeader } from "@/components/shared/page-header";
import { EmptyState } from "@/components/shared/empty-state";
import { StatusBadge } from "@/components/shared/status-badge";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Pagination, ResultState } from "./common";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";

export function OperatorDirectory() {
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [query, setQuery] = useState("");
  const [active, setActive] = useState("");
  const [createOpen, setCreateOpen] = useState(false);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [createError, setCreateError] = useState("");
  const [createSuccess, setCreateSuccess] = useState("");
  const [creating, setCreating] = useState(false);
  const [activityId, setActivityId] = useState("");
  const [activityError, setActivityError] = useState("");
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
      <Dialog open={createOpen} onOpenChange={setCreateOpen}>
        <DialogTrigger render={<Button />}>Create Operator</DialogTrigger>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Create Operator</DialogTitle>
          </DialogHeader>
          <form
            className="space-y-3"
            onSubmit={async (event) => {
              event.preventDefault();
              if (creating) return;
              setCreateError("");
              setCreateSuccess("");
              setCreating(true);
              try {
                await createOperator({ name, email, phone, password });
                setCreateSuccess("Operator account created.");
                setName("");
                setEmail("");
                setPhone("");
                setPassword("");
                setCreateOpen(false);
                result.retry();
              } catch (error) {
                setCreateError(
                  error instanceof Error ? error.message : "Unable to create Operator.",
                );
              } finally {
                setCreating(false);
              }
            }}
          >
            <Input
              required
              minLength={2}
              maxLength={100}
              aria-label="Operator name"
              placeholder="Full name"
              value={name}
              onChange={(event) => setName(event.target.value)}
            />
            <Input
              required
              type="email"
              aria-label="Operator email"
              placeholder="Email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
            />
            <Input
              required
              minLength={6}
              maxLength={30}
              aria-label="Operator phone"
              placeholder="Phone"
              value={phone}
              onChange={(event) => setPhone(event.target.value)}
            />
            <Input
              required
              type="password"
              minLength={8}
              maxLength={128}
              aria-label="Initial password"
              placeholder="Initial password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
            />
            {createError && (
              <p className="text-sm text-destructive" role="alert">
                {createError}
              </p>
            )}
            <DialogFooter>
              <Button type="submit" disabled={creating}>
                {creating ? "Creating..." : "Create Operator"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
      {createSuccess && (
        <p className="text-sm text-green-700" role="status">
          {createSuccess}
        </p>
      )}
      {activityError && (
        <p className="text-sm text-destructive" role="alert">
          {activityError}
        </p>
      )}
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
                  {operator.name ?? operator.phone ?? "Operator"}
                </h2>
                <StatusBadge tone={operator.isActive ? "success" : "neutral"}>
                  {operator.isActive ? "Active" : "Inactive"}
                </StatusBadge>
              </div>
              {operator.email && (
                <p className="text-sm text-muted-foreground">{operator.email}</p>
              )}
              <p className="text-sm text-muted-foreground">
                Phone · {operator.phone ?? "Not provided"}
              </p>
              <p className="break-all text-sm text-muted-foreground">
                {operator.id}
              </p>
              <div className="flex flex-wrap gap-2">
                <Button
                  variant="outline"
                  render={<Link href={"/admin/operators/" + operator.id} />}
                >
                  View details
                </Button>
                {operator.isActive ? (
                  <AlertDialog>
                    <AlertDialogTrigger
                      render={<Button variant="outline" disabled={activityId === operator.id} />}
                    >
                      Deactivate
                    </AlertDialogTrigger>
                    <AlertDialogContent>
                      <AlertDialogHeader>
                        <AlertDialogTitle>Deactivate Operator?</AlertDialogTitle>
                        <AlertDialogDescription>
                          This blocks future Operator actions and assignments. Existing assignments remain unchanged.
                        </AlertDialogDescription>
                      </AlertDialogHeader>
                      <AlertDialogFooter>
                        <AlertDialogCancel>Cancel</AlertDialogCancel>
                        <AlertDialogAction
                          onClick={async () => {
                            setActivityId(operator.id);
                            setActivityError("");
                            try {
                              await setOperatorActivity(operator.id, false);
                              result.retry();
                            } catch (error) {
                              setActivityError(
                                error instanceof Error
                                  ? error.message
                                  : "Unable to deactivate Operator.",
                              );
                            } finally {
                              setActivityId("");
                            }
                          }}
                        >
                          Deactivate
                        </AlertDialogAction>
                      </AlertDialogFooter>
                    </AlertDialogContent>
                  </AlertDialog>
                ) : (
                  <Button
                    variant="outline"
                    disabled={activityId === operator.id}
                    onClick={async () => {
                      setActivityId(operator.id);
                      setActivityError("");
                      try {
                        await setOperatorActivity(operator.id, true);
                        result.retry();
                      } catch (error) {
                        setActivityError(
                          error instanceof Error
                            ? error.message
                            : "Unable to activate Operator.",
                        );
                      } finally {
                        setActivityId("");
                      }
                    }}
                  >
                    Activate
                  </Button>
                )}
              </div>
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
            {result.data.operator.name && (
              <p>Name · {result.data.operator.name}</p>
            )}
            {result.data.operator.email && (
              <p>Email · {result.data.operator.email}</p>
            )}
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
