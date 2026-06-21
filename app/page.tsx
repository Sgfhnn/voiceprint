"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { clients, getClient } from "@/lib/clients";
import ClientCard from "@/components/ClientCard";
import BriefInput from "@/components/BriefInput";
import OutputCard from "@/components/OutputCard";
import HistoryList from "@/components/HistoryList";
import type { CaptionResult, HistoryItem } from "@/components/types";

const HISTORY_KEY = "voiceprint:history:v1";
const HISTORY_PER_CLIENT = 4;

type HistoryMap = Record<string, HistoryItem[]>;

function loadHistory(): HistoryMap {
  if (typeof window === "undefined") return {};
  try {
    const raw = window.localStorage.getItem(HISTORY_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    if (parsed && typeof parsed === "object") return parsed as HistoryMap;
  } catch {
    // ignore corrupt localStorage
  }
  return {};
}

export default function Page() {
  const [selectedId, setSelectedId] = useState<string>(clients[0].id);
  const [brief, setBrief] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<CaptionResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [history, setHistory] = useState<HistoryMap>({});
  const outputRef = useRef<HTMLDivElement | null>(null);

  const selectedClient = useMemo(() => getClient(selectedId)!, [selectedId]);
  const clientHistory = history[selectedId] ?? [];

  // Load history once on mount (client-only).
  useEffect(() => {
    setHistory(loadHistory());
  }, []);

  // Reset transient state when switching clients.
  useEffect(() => {
    setResult(null);
    setError(null);
    setBrief("");
  }, [selectedId]);

  async function handleGenerate() {
    if (!brief.trim() || loading) return;
    setLoading(true);
    setError(null);
    setResult(null);
    try {
      const res = await fetch("/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ clientId: selectedId, brief: brief.trim() }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data?.error || "Generation failed.");
        return;
      }
      const captioned: CaptionResult = {
        clientId: data.clientId,
        caption: data.caption,
        hashtags: data.hashtags,
        needsClarification: data.needsClarification,
        clarificationQuestion: data.clarificationQuestion,
      };
      setResult(captioned);

      // Prepend to per-client history, capped at HISTORY_PER_CLIENT.
      const item: HistoryItem = { ...captioned, brief: brief.trim(), createdAt: Date.now() };
      setHistory((prev) => {
        const prevItems = prev[selectedId] ?? [];
        const nextItems = [item, ...prevItems].slice(0, HISTORY_PER_CLIENT);
        const nextMap = { ...prev, [selectedId]: nextItems };
        if (typeof window !== "undefined") {
          try {
            window.localStorage.setItem(HISTORY_KEY, JSON.stringify(nextMap));
          } catch {
            // storage full / disabled — keep in-memory only
          }
        }
        return nextMap;
      });

      // Scroll the output into view on small screens.
      requestAnimationFrame(() => {
        outputRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" });
      });
    } catch {
      setError("Network error. Check your connection and try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="mx-auto flex min-h-screen max-w-3xl flex-col gap-8 px-4 py-8 sm:px-6 sm:py-12">
      <header className="flex flex-col gap-1">
        <h1 className="text-xl font-semibold tracking-tight text-neutral-900">
          Voiceprint
        </h1>
        <p className="text-sm text-neutral-500">
          Pick a client, write a one-line brief, get a caption in their voice.
        </p>
      </header>

      {/* Client selector */}
      <section aria-label="Client selector">
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
          {clients.map((c) => (
            <ClientCard
              key={c.id}
              client={c}
              selected={c.id === selectedId}
              onSelect={setSelectedId}
            />
          ))}
        </div>
      </section>

      {/* Brief + generate */}
      <section aria-label="Brief">
        <BriefInput
          brief={brief}
          onChange={setBrief}
          onSubmit={handleGenerate}
          loading={loading}
          disabled={false}
        />
      </section>

      {/* Output */}
      <section ref={outputRef} aria-label="Output" className="flex flex-col gap-4">
        {error && (
          <div className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-800">
            {error}
          </div>
        )}
        {loading && !result && (
          <div className="rounded-lg border border-dashed border-neutral-300 bg-white p-6 text-center text-sm text-neutral-500">
            Generating a caption in {selectedClient.name}&rsquo;s voice…
          </div>
        )}
        {result && (
          <OutputCard
            result={result}
            client={selectedClient}
            brief={brief.trim()}
          />
        )}
        <HistoryList items={clientHistory} client={selectedClient} />
      </section>

      <footer className="mt-auto pt-8 text-center text-xs text-neutral-400">
        {clients.length} clients · captions generated per-client by Groq
      </footer>
    </main>
  );
}
