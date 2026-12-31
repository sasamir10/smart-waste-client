"use client";

import { useState } from "react";
import { askAssistant, type AssistantTurn } from "@/lib/api/phase7";
import { prepareAssistantHistory } from "@/lib/assistant-history";
import { PageHeader } from "@/components/shared/page-header";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";

type ChatMessage = AssistantTurn & { id: string };

export function WasteAssistant() {
  const [message, setMessage] = useState("");
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function submit() {
    const trimmed = message.trim();
    if (trimmed.length < 3 || loading) return;
    setLoading(true);
    setError("");
    const historySnapshot = prepareAssistantHistory(messages);
    const userMsg: ChatMessage = {
      id: `user-${Date.now()}`,
      role: "user",
      text: trimmed,
    };
    setMessages((prev) => [...prev, userMsg].slice(-20));
    setMessage("");

    try {
      const reply = await askAssistant(trimmed, historySnapshot);
      setMessages((prev) =>
        [
          ...prev,
          { id: `model-${Date.now()}`, role: "model" as const, text: reply.message },
        ].slice(-20),
      );
    } catch (e) {
      setError(e instanceof Error ? e.message : "The assistant is unavailable.");
      setMessage(trimmed);
      setMessages((prev) => prev.filter((item) => item.id !== userMsg.id));
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="space-y-5">
      <PageHeader
        title="Waste Assistant"
        description="General waste classification and recycling guidance. This assistant does not access private collection or payment records."
      />
      {messages.length > 0 && (
        <div className="space-y-3 rounded-xl border bg-card p-4">
          <div className="flex items-center justify-between border-b pb-2">
            <span className="text-xs font-medium text-muted-foreground">
              Conversation ({messages.length})
            </span>
            <Button
              size="sm"
              variant="ghost"
              disabled={loading}
              onClick={() => {
                setMessages([]);
                setError("");
              }}
            >
              New chat
            </Button>
          </div>
          <div className="space-y-3">
            {messages.map((entry) => (
              <article
                key={entry.id}
                className={
                  entry.role === "user"
                    ? "ml-auto max-w-[85%] rounded-xl bg-primary/10 p-3 text-sm leading-6"
                    : "mr-auto max-w-[90%] rounded-xl border bg-background p-3 text-sm leading-6 whitespace-pre-wrap"
                }
              >
                <p className="mb-1 text-xs font-semibold text-muted-foreground">
                  {entry.role === "user" ? "You" : "EcoLoop Assistant"}
                </p>
                <p>{entry.text}</p>
              </article>
            ))}
          </div>
        </div>
      )}
      <div className="space-y-3 rounded-xl border bg-card p-4">
        <Textarea
          value={message}
          onChange={(event) => setMessage(event.target.value)}
          maxLength={1000}
          placeholder="How should I separate plastic, paper, and food waste?"
        />
        <Button
          disabled={loading || message.trim().length < 3}
          onClick={() => void submit()}
        >
          {loading ? "Asking..." : "Ask assistant"}
        </Button>
      </div>
      {error && (
        <p
          role="alert"
          className="rounded-lg border border-destructive/30 p-3 text-sm text-destructive"
        >
          {error}
        </p>
      )}
    </div>
  );
}
