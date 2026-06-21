"use client";

import type { ClientProfile } from "@/lib/clients";

export default function ClientCard({
  client,
  selected,
  onSelect,
}: {
  client: ClientProfile;
  selected: boolean;
  onSelect: (id: string) => void;
}) {
  return (
    <button
      type="button"
      onClick={() => onSelect(client.id)}
      aria-pressed={selected}
      className={[
        "group w-full text-left rounded-lg border bg-white p-4 transition",
        "focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-1",
        selected
          ? "border-transparent shadow-sm ring-2"
          : "border-neutral-200 hover:border-neutral-300 hover:bg-neutral-50",
      ].join(" ")}
      style={
        selected
          ? ({
              // ring color = accent, applied via CSS var so Tailwind can see it
              boxShadow: `0 0 0 2px ${client.accent}`,
            } as React.CSSProperties)
          : undefined
      }
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <div className="truncate font-medium text-neutral-900">{client.name}</div>
          <div className="truncate text-sm text-neutral-500">{client.industry}</div>
        </div>
        <span
          className="shrink-0 rounded-full px-2 py-0.5 text-xs font-medium text-white"
          style={{ backgroundColor: client.accent }}
        >
          {client.voiceTag}
        </span>
      </div>
    </button>
  );
}
