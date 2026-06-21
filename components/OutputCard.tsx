"use client";

import { useState } from "react";
import type { ClientProfile } from "@/lib/clients";
import type { CaptionResult } from "./types";

export default function OutputCard({
  result,
  client,
  brief,
}: {
  result: CaptionResult;
  client: ClientProfile;
  brief: string;
}) {
  const [copied, setCopied] = useState(false);

  const fullText = [
    result.caption,
    result.hashtags.length ? result.hashtags.map((h) => `#${h}`).join(" ") : "",
  ]
    .filter(Boolean)
    .join("\n\n");

  async function copy() {
    try {
      await navigator.clipboard.writeText(fullText);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      // clipboard can be blocked in insecure contexts; fail quietly
    }
  }

  return (
    <div
      className="rounded-lg border p-5"
      style={{
        backgroundColor: `${client.accent}0D`, // ~5% tint
        borderColor: `${client.accent}40`,
      }}
    >
      <div className="mb-3 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span
            className="h-2.5 w-2.5 rounded-full"
            style={{ backgroundColor: client.accent }}
            aria-hidden
          />
          <span className="text-sm font-medium text-neutral-700">
            {client.name}
          </span>
        </div>
        <button
          type="button"
          onClick={copy}
          className="rounded-md border border-neutral-300 bg-white px-2.5 py-1 text-xs font-medium text-neutral-700 transition hover:bg-neutral-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-neutral-400"
        >
          {copied ? "Copied" : "Copy"}
        </button>
      </div>

      <p className="whitespace-pre-wrap font-mono text-[15px] leading-relaxed text-neutral-900">
        {result.caption}
      </p>

      {result.hashtags.length > 0 && (
        <div className="mt-3 flex flex-wrap gap-1.5">
          {result.hashtags.map((h, i) => (
            <span
              key={`${h}-${i}`}
              className="rounded bg-neutral-900/5 px-2 py-0.5 font-mono text-xs text-neutral-700"
            >
              #{h}
            </span>
          ))}
        </div>
      )}

      {result.needsClarification && (
        <div
          className="mt-4 rounded-md border border-amber-300 bg-amber-50 p-3 text-sm text-amber-900"
          role="status"
        >
          <div className="font-medium">Needs a detail before publishing</div>
          <p className="mt-0.5 text-amber-800">
            {result.clarificationQuestion || "A key detail was missing from the brief."}
          </p>
        </div>
      )}

      {brief && (
        <div className="mt-4 border-t border-neutral-900/10 pt-2 text-xs text-neutral-500">
          Brief: <span className="font-mono">{brief}</span>
        </div>
      )}
    </div>
  );
}
