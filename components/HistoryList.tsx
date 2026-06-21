"use client";

import type { ClientProfile } from "@/lib/clients";
import type { HistoryItem } from "./types";

export default function HistoryList({
  items,
  client,
}: {
  items: HistoryItem[];
  client: ClientProfile;
}) {
  if (items.length === 0) return null;

  return (
    <div className="flex flex-col gap-2">
      <h2 className="text-sm font-medium text-neutral-700">
        Recent — {client.name}
      </h2>
      <ul className="flex flex-col gap-2">
        {items.map((item) => (
          <li
            key={item.createdAt}
            className="rounded-md border border-neutral-200 bg-white p-3"
          >
            <div className="mb-1 flex items-center justify-between gap-2">
              <span className="truncate text-xs text-neutral-500">
                {item.brief}
              </span>
              <time className="shrink-0 text-[11px] text-neutral-400">
                {new Date(item.createdAt).toLocaleTimeString([], {
                  hour: "2-digit",
                  minute: "2-digit",
                })}
              </time>
            </div>
            <p className="line-clamp-2 font-mono text-xs text-neutral-700">
              {item.caption}
            </p>
            {item.hashtags.length > 0 && (
              <p className="mt-1 line-clamp-1 font-mono text-[11px] text-neutral-400">
                {item.hashtags.map((h) => `#${h}`).join(" ")}
              </p>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
}
