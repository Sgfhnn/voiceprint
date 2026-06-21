"use client";

export default function BriefInput({
  brief,
  onChange,
  onSubmit,
  loading,
  disabled,
}: {
  brief: string;
  onChange: (value: string) => void;
  onSubmit: () => void;
  loading: boolean;
  disabled: boolean;
}) {
  return (
    <div className="flex flex-col gap-2">
      <label htmlFor="brief" className="text-sm font-medium text-neutral-700">
        Brief — what is the post about?
      </label>
      <textarea
        id="brief"
        value={brief}
        onChange={(e) => onChange(e.target.value)}
        placeholder={
          disabled
            ? "Pick a client above first."
            : "e.g. Friday sourdough drop, limited loaves, ready at 7am"
        }
        rows={3}
        disabled={disabled || loading}
        className="w-full resize-y rounded-lg border border-neutral-300 bg-white p-3 text-sm text-neutral-900 placeholder:text-neutral-400 focus:border-neutral-400 focus:outline-none focus:ring-1 focus:ring-neutral-400 disabled:cursor-not-allowed disabled:bg-neutral-100"
      />
      <div className="flex items-center justify-between">
        <span className="text-xs text-neutral-400">
          One line is enough. The client&rsquo;s voice does the rest.
        </span>
        <button
          type="button"
          onClick={onSubmit}
          disabled={disabled || loading || !brief.trim()}
          className="rounded-lg bg-neutral-900 px-4 py-2 text-sm font-medium text-white transition hover:bg-neutral-800 focus:outline-none focus-visible:ring-2 focus-visible:ring-neutral-400 focus-visible:ring-offset-1 disabled:cursor-not-allowed disabled:bg-neutral-300"
        >
          {loading ? "Generating…" : "Generate"}
        </button>
      </div>
    </div>
  );
}
