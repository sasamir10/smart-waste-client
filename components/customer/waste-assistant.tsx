"use client";
import { useState } from "react";
import { askAssistant } from "@/lib/api/phase7";
import { PageHeader } from "@/components/shared/page-header";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";

export function WasteAssistant() {
  const [message, setMessage] = useState("");
  const [answer, setAnswer] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  async function submit() {
    setLoading(true); setError(""); setAnswer("");
    try { setAnswer((await askAssistant(message)).message); }
    catch (e) { setError(e instanceof Error ? e.message : "The assistant is unavailable."); }
    finally { setLoading(false); }
  }
  return (
    <div className="space-y-5">
      <PageHeader title="Waste Assistant" description="General waste classification and recycling guidance. This assistant does not access private collection or payment records." />
      <div className="rounded-xl border bg-card p-4 space-y-3">
        <Textarea value={message} onChange={(event) => setMessage(event.target.value)} maxLength={1000} placeholder="How should I separate plastic, paper, and food waste?" />
        <Button disabled={loading || message.trim().length < 3} onClick={submit}>{loading ? "Asking..." : "Ask assistant"}</Button>
      </div>
      {error && <p role="alert" className="rounded-lg border border-destructive/30 p-3 text-sm text-destructive">{error}</p>}
      {answer && <article className="rounded-xl border bg-card p-4 whitespace-pre-wrap text-sm leading-6">{answer}</article>}
    </div>
  );
}
