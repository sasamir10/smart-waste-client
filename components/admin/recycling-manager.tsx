"use client";
import { useCallback, useEffect, useState } from "react";
import { requestJson } from "@/lib/api/client";
import { z } from "zod";
import { PageHeader } from "@/components/shared/page-header";
import { LoadingState } from "@/components/shared/loading-state";
import { EmptyState } from "@/components/shared/empty-state";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { getMaster } from "@/lib/api/admin";
import { completeRecycling, getRecyclingRecords, processRecycling, updateRecycling } from "@/lib/api/phase7";
import { ImageUpload } from "@/components/shared/image-upload";

const summary = z.object({ data: z.object({ totals: z.unknown().nullable(), pendingCount: z.number(), centers: z.array(z.unknown()), categories: z.array(z.unknown()) }) });
type RecyclingItem = Awaited<ReturnType<typeof getRecyclingRecords>>["data"][number];

export function RecyclingManager() {
  const [data, setData] = useState<Awaited<ReturnType<typeof getRecyclingRecords>> | null>(null);
  const [summaryData, setSummaryData] = useState<z.infer<typeof summary> | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [centers, setCenters] = useState<Array<{ id: string; name: string; isActive: boolean }>>([]);
  const [selected, setSelected] = useState<RecyclingItem | null>(null);
  const [centerId, setCenterId] = useState("");
  const [recyclableKg, setRecyclableKg] = useState("");
  const [nonRecyclableKg, setNonRecyclableKg] = useState("");
  const [notes, setNotes] = useState("");
  const refresh = useCallback(async () => {
    setLoading(true); setError("");
    try {
      const [records, totals] = await Promise.all([
        getRecyclingRecords({ page, limit: 20, status, requestId: search }),
        requestJson("v1/admin/recycling/summary", summary, { authenticated: true }),
      ]);
      const centerPage = await getMaster("recycling-centers", { page: 1, limit: 100, isActive: "true" });
      setCenters(centerPage.data as Array<{ id: string; name: string; isActive: boolean }>);
      setData(records); setSummaryData(totals.data);
    } catch (e) { setError(e instanceof Error ? e.message : "Could not load recycling records."); }
    finally { setLoading(false); }
  }, [page, status, search]);
  useEffect(() => {
    const frame = window.requestAnimationFrame(() => { void refresh(); });
    return () => window.cancelAnimationFrame(frame);
  }, [refresh]);
  async function process(id: string) {
    await processRecycling(id);
    await refresh();
  }
  return (
    <div className="space-y-5">
      <PageHeader title="Recycling management" description="Review reconciled weights and processing status." />
      <form className="flex flex-wrap gap-3" onSubmit={(event) => { event.preventDefault(); setPage(1); void refresh(); }}>
        <Input aria-label="Request ID" placeholder="Request ID" value={search} onChange={(event) => setSearch(event.target.value)} className="max-w-xs" />
        <select aria-label="Processing status" className="rounded-lg border bg-card px-3" value={status} onChange={(event) => { setStatus(event.target.value); setPage(1); }}>
          <option value="">All statuses</option><option value="PENDING">Pending</option><option value="PROCESSED">Processed</option>
        </select>
        <Button type="submit">Filter</Button>
      </form>
      {selected && (
        <section className="space-y-3 rounded-xl border bg-card p-4">
          <h2 className="font-semibold">Edit pending reconciliation</h2>
          <div className="grid gap-3 sm:grid-cols-3">
            <Input aria-label="Recyclable kg" value={recyclableKg} onChange={(event) => setRecyclableKg(event.target.value)} />
            <Input aria-label="Non-recyclable kg" value={nonRecyclableKg} onChange={(event) => setNonRecyclableKg(event.target.value)} />
            <select aria-label="Recycling center" className="rounded-lg border bg-card px-3" value={centerId} onChange={(event) => setCenterId(event.target.value)}>
              <option value="">No center</option>{centers.map((center) => <option key={center.id} value={center.id}>{center.name}</option>)}
            </select>
          </div>
          <Input aria-label="Processing notes" value={notes} onChange={(event) => setNotes(event.target.value)} />
          <div className="flex gap-2">
            <Button onClick={async () => {
              if (!selected.categoryId) return;
              await updateRecycling(selected.id, { categoryId: selected.categoryId, recyclableKg, nonRecyclableKg, centerId: centerId || null, notes });
              setSelected(null); await refresh();
            }}>Save update</Button>
            <Button variant="outline" onClick={() => setSelected(null)}>Cancel</Button>
          </div>
        </section>
      )}
      {loading ? <LoadingState label="Loading recycling records" /> : error ? <p role="alert" className="rounded-lg border p-3 text-sm text-destructive">{error}</p> : !data?.data.length ? <EmptyState title="No recycling records" description="Paid collected requests can generate recycling records." /> : (
        <>
          <p className="rounded-lg border bg-card p-3 text-sm">Pending records: <strong>{summaryData?.data.pendingCount ?? 0}</strong></p>
          <div className="space-y-3">{data.data.map((item) => <article key={item.id} className="rounded-xl border bg-card p-4">
            <div className="flex flex-wrap justify-between gap-3"><strong>{typeof item.requestId === "string" ? item.requestId : item.requestId.requestNumber}</strong><span className="text-sm">{item.status}</span></div>
            <p className="mt-2 text-sm text-muted-foreground">Actual {item.actualKg} kg · Recyclable {item.recyclableKg} kg · Non-recyclable {item.nonRecyclableKg} kg</p>
            {item.status === "PENDING" && <Button className="mt-3" variant="outline" onClick={() => void process(item.id)}>Mark processed</Button>}
            {item.status === "PENDING" && <Button className="mt-3 ml-2" variant="outline" onClick={() => {
              setSelected(item); setRecyclableKg(item.recyclableKg); setNonRecyclableKg(item.nonRecyclableKg); setCenterId(typeof item.centerId === "string" ? item.centerId : item.centerId?.id ?? ""); setNotes(item.notes ?? "");
            }}>Edit reconciliation</Button>}
            <div className="mt-3"><ImageUpload purpose="RECYCLING_EVIDENCE" recordId={item.id} label="Upload recycling evidence" onUploaded={() => void refresh()} /></div>
            {item.status === "PROCESSED" && typeof item.requestId === "object" && <Button className="mt-3 ml-2" variant="outline" onClick={() => { if (typeof item.requestId === "object") void completeRecycling(item.requestId.id).then(refresh); }}>Complete collection</Button>}
          </article>)}</div>
        </>
      )}
    </div>
  );
}
