"use client";

import { useCallback, useRef, useState } from "react";
import {
  deleteMaster,
  getMaster,
  getMasterDetail,
  saveMaster,
  type MasterKind,
  type MasterRecord,
} from "@/lib/api/admin";
import {
  buildMasterInput,
  initialMasterValues,
  type FormValues,
} from "@/lib/admin-master-form";
import { useResource } from "@/components/shared/use-resource";
import { PageHeader } from "@/components/shared/page-header";
import { EmptyState } from "@/components/shared/empty-state";
import { StatusBadge } from "@/components/shared/status-badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { ConfirmAction, Pagination, ResultState } from "./common";
import { ImageUpload } from "@/components/shared/image-upload";

const titles = {
  categories: "Waste categories",
  areas: "Collection areas",
  "recycling-centers": "Recycling centers",
};
export function MasterManager({
  kind,
  pricing = false,
}: {
  kind: MasterKind;
  pricing?: boolean;
}) {
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [query, setQuery] = useState("");
  const [active, setActive] = useState("");
  const [order, setOrder] = useState("asc");
  const [editing, setEditing] = useState<MasterRecord | "new" | null>(null);
  const [message, setMessage] = useState("");
  const [failure, setFailure] = useState("");
  const [busy, setBusy] = useState(false);
  const inFlight = useRef(false);
  const load = useCallback(
    (signal: AbortSignal) =>
      getMaster(
        kind,
        {
          page,
          limit: 20,
          q: query,
          isActive: active,
          sort: "name",
          order,
        },
        signal,
      ),
    [kind, page, query, active, order],
  );
  const result = useResource(load);
  async function run(operation: () => Promise<unknown>, success: string) {
    if (inFlight.current) return;
    inFlight.current = true;
    setBusy(true);
    setFailure("");
    setMessage("");
    try {
      await operation();
      setMessage(success);
      setEditing(null);
      result.retry();
    } catch (error) {
      setFailure(
        error instanceof Error
          ? error.message
          : "The action could not be completed.",
      );
    } finally {
      inFlight.current = false;
      setBusy(false);
    }
  }
  async function edit(id: string) {
    if (inFlight.current) return;
    inFlight.current = true;
    setBusy(true);
    setFailure("");
    setMessage("");
    try {
      setEditing(await getMasterDetail(kind, id));
    } catch (error) {
      setFailure(
        error instanceof Error ? error.message : "Record unavailable.",
      );
    } finally {
      inFlight.current = false;
      setBusy(false);
    }
  }
  return (
    <div className="space-y-6">
      <PageHeader
        title={pricing ? "Category pricing" : titles[kind]}
        description="Manage the records used by collection requests."
      />
      <Button
        disabled={busy}
        onClick={() => {
          setEditing("new");
          setFailure("");
          setMessage("");
        }}
      >
        Create record
      </Button>
      {message && (
        <p role="status" className="text-success">
          {message}
        </p>
      )}
      {failure && (
        <p role="alert" className="text-destructive">
          {failure}
        </p>
      )}
      {editing && (
        <MasterForm
          key={editing === "new" ? "new" : editing.id}
          kind={kind}
          record={editing === "new" ? undefined : editing}
          pricing={pricing}
          busy={busy}
          onCancel={() => setEditing(null)}
          onSave={(input) =>
            void run(
              () =>
                saveMaster(
                  kind,
                  editing === "new" ? undefined : editing.id,
                  input,
                ),
              "Record saved.",
            )
          }
        />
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
          aria-label="Search records"
          placeholder="Search by name"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="max-w-xs"
        />
        <Button type="submit">Search</Button>
        <select
          aria-label="Activity status"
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
        <select
          aria-label="Name order"
          className="rounded-lg border bg-card px-3"
          value={order}
          onChange={(e) => {
            setOrder(e.target.value);
            setPage(1);
          }}
        >
          <option value="asc">Name A–Z</option>
          <option value="desc">Name Z–A</option>
        </select>
      </form>
      <ResultState {...result}>
        {!result.data?.data.length ? (
          <EmptyState
            title="No records found"
            description="Try another filter or create a record."
          />
        ) : (
          <div className="space-y-3">
            {result.data.data.map((record) => (
              <article
                key={record.id}
                className="space-y-3 rounded-xl border bg-card p-4"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h2 className="text-lg font-semibold">{record.name}</h2>
                  <StatusBadge tone={record.isActive ? "success" : "neutral"}>
                    {record.isActive ? "Active" : "Inactive"}
                  </StatusBadge>
                </div>
                {"pricePerKg" in record && (
                  <p>
                    BDT {record.pricePerKg} / kg · {record.description}
                  </p>
                )}
                {"cityOrDistrict" in record && (
                  <p>
                    {record.cityOrDistrict} · {record.description}
                  </p>
                )}
                {"location" in record && record.location && (
                  <p>{record.location}</p>
                )}
                <div className="flex flex-wrap gap-2">
                  <Button
                    variant="outline"
                    disabled={busy}
                    onClick={() => void edit(record.id)}
                  >
                    Edit details
                  </Button>
                  <ConfirmAction
                    label={record.isActive ? "Deactivate" : "Activate"}
                    disabled={busy}
                    description="This changes availability for new requests and preserves existing records."
                    onConfirm={() =>
                      void run(
                        () =>
                          saveMaster(kind, record.id, {
                            isActive: !record.isActive,
                          }),
                        "Availability updated.",
                      )
                    }
                  />
                  {kind !== "recycling-centers" && (
                    <ConfirmAction
                      label="Delete unused record"
                      disabled={busy}
                      description="Records referenced by collection requests cannot be deleted. Deactivation preserves history."
                      onConfirm={() =>
                        void run(
                          () => deleteMaster(kind, record.id),
                          "Record deleted.",
                        )
                      }
                    />
                  )}
                </div>
              </article>
            ))}
          </div>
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

function MasterForm({
  kind,
  record,
  pricing,
  busy,
  onCancel,
  onSave,
}: {
  kind: MasterKind;
  record?: MasterRecord;
  pricing: boolean;
  busy: boolean;
  onCancel: () => void;
  onSave: (input: unknown) => void;
}) {
  const [values, setValues] = useState(() => initialMasterValues(record));
  const [error, setError] = useState("");
  function field(
    key: Exclude<keyof FormValues, "isActive">,
    label: string,
    multiline = false,
  ) {
    const props = {
      id: "master-" + key,
      value: values[key],
      onChange: (
        e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>,
      ) => setValues((current) => ({ ...current, [key]: e.target.value })),
    };
    return (
      <div className="space-y-2" key={key}>
        <Label htmlFor={props.id}>{label}</Label>
        {multiline ? <Textarea {...props} /> : <Input {...props} />}
      </div>
    );
  }
  return (
    <form
      className="space-y-4 rounded-xl border bg-card p-5"
      onSubmit={(e) => {
        e.preventDefault();
        const result = buildMasterInput(kind, values, record);
        if ("error" in result) setError(result.error ?? "Check the form.");
        else {
          setError("");
          onSave(result.input);
        }
      }}
    >
      <h2 className="text-xl font-semibold">
        {record ? "Edit " + record.name : "Create record"}
      </h2>
      {field("name", "Name")}
      {kind !== "recycling-centers" &&
        field("description", "Description", true)}
      {kind === "areas" && field("cityOrDistrict", "City or district")}
      {kind === "recycling-centers" && field("location", "Location (optional)")}
      {kind === "categories" && (
        <>
          {field("examples", "Accepted examples, one per line", true)}
          {field("price", "Price per kg (BDT)")}
          {field("imageId", "Existing image public ID")}
          {field("imageUrl", "Existing image URL")}
          {record && (
            <ImageUpload
              purpose="CATEGORY_IMAGE"
              recordId={record.id}
              label="Replace category image"
              onUploaded={(reference) => setValues((current) => ({
                ...current,
                imageId: reference.publicId,
                imageUrl: reference.url,
              }))}
            />
          )}
        </>
      )}
      <label className="flex items-center gap-2">
        <input
          type="checkbox"
          checked={values.isActive}
          onChange={(e) => setValues({ ...values, isActive: e.target.checked })}
        />{" "}
        Active
      </label>
      {pricing && (
        <p className="text-sm text-muted-foreground">
          Price changes apply to new requests. Saved request prices remain
          unchanged.
        </p>
      )}
      {error && (
        <p role="alert" className="text-destructive">
          {error}
        </p>
      )}
      <div className="flex gap-2">
        <Button type="submit" disabled={busy}>
          {busy ? "Saving…" : "Save"}
        </Button>
        <Button
          type="button"
          variant="outline"
          disabled={busy}
          onClick={onCancel}
        >
          Cancel
        </Button>
      </div>
    </form>
  );
}
