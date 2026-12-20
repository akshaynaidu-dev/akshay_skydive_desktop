import { useState, useMemo } from "react";
import { Search, Trash2 } from "lucide-react";
import type { ActivityCategory, ActivityEntry } from "../core/types";

interface ActivityViewProps {
  entries: ActivityEntry[];
  onClear: () => void;
}

const FILTERS: { id: "all" | ActivityCategory; label: string }[] = [
  { id: "all", label: "All" },
  { id: "command", label: "Commands" },
  { id: "approval", label: "Approvals" },
  { id: "stopped", label: "Stopped" },
  { id: "system", label: "System" },
];

const STATUS_STYLE: Record<ActivityEntry["status"], { label: string; color: string }> = {
  done: { label: "Completed", color: "text-[var(--status-ok)]" },
  pending: { label: "Pending", color: "text-[var(--status-warn)]" },
  denied: { label: "Denied", color: "text-[var(--ink-muted)]" },
  stopped: { label: "Stopped", color: "text-[var(--status-stop)]" },
};

export function ActivityView({ entries, onClear }: ActivityViewProps) {
  const [filter, setFilter] = useState<"all" | ActivityCategory>("all");
  const [query, setQuery] = useState("");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return entries.filter((item) => {
      if (filter !== "all" && item.category !== filter) return false;
      if (!q) return true;
      return (
        item.title.toLowerCase().includes(q) ||
        item.detail.toLowerCase().includes(q)
      );
    });
  }, [entries, filter, query]);

  return (
    <div className="mx-auto flex w-full max-w-4xl flex-col gap-6">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[var(--border-line)] pb-5">
        <div>
          <h1 className="text-2xl font-semibold text-[var(--ink-primary)]">Activity</h1>
          <p className="mt-1 text-sm text-[var(--ink-muted)]">
            Chronological log of commands, approval reviews, and stop events.
          </p>
        </div>
        <button
          type="button"
          onClick={onClear}
          disabled={entries.length === 0}
          className="inline-flex items-center gap-2 whitespace-nowrap rounded-lg border border-[var(--border-strong)] bg-[var(--bg-surface)] px-3.5 py-2 text-sm font-medium text-[var(--ink-secondary)] transition-colors hover:bg-[var(--bg-elevated)] disabled:cursor-not-allowed disabled:opacity-40"
        >
          <Trash2 className="h-4 w-4 shrink-0" aria-hidden="true" />
          Clear log
        </button>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div
          role="tablist"
          aria-label="Filter activity"
          className="flex flex-wrap items-center gap-1 rounded-lg border border-[var(--border-line)] bg-[var(--bg-rail)] p-1"
        >
          {FILTERS.map((item) => (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={filter === item.id}
              onClick={() => setFilter(item.id)}
              className={`whitespace-nowrap rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
                filter === item.id
                  ? "bg-[var(--bg-elevated)] text-[var(--ink-primary)]"
                  : "text-[var(--ink-muted)] hover:text-[var(--ink-primary)]"
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>

        <label className="flex min-w-[220px] items-center gap-2 rounded-lg border border-[var(--border-line)] bg-[var(--bg-surface)] px-3 py-1.5">
          <Search className="h-4 w-4 shrink-0 text-[var(--ink-muted)]" aria-hidden="true" />
          <span className="sr-only">Search activity log</span>
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Filter entries…"
            className="w-full bg-transparent text-sm text-[var(--ink-primary)] placeholder-[var(--ink-muted)] outline-none"
          />
        </label>
      </div>

      {filtered.length === 0 ? (
        <div className="rounded-xl border border-[var(--border-line)] bg-[var(--bg-surface)] px-6 py-12 text-center">
          <p className="text-sm font-medium text-[var(--ink-primary)]">No matching activity</p>
          <p className="mt-1 text-sm text-[var(--ink-muted)]">
            {entries.length === 0
              ? "Run a command from Home or the Floating bar to record session events."
              : "Try clearing the search query or selecting a different filter."}
          </p>
        </div>
      ) : (
        <div className="overflow-x-auto rounded-xl border border-[var(--border-line)] bg-[var(--bg-surface)]">
          <table className="w-full border-collapse text-left">
            <thead>
              <tr className="border-b border-[var(--border-line)] text-xs font-medium text-[var(--ink-muted)]">
                <th className="py-3 pl-4 pr-3 font-medium">Time</th>
                <th className="py-3 px-3 font-medium">Event</th>
                <th className="py-3 pl-3 pr-4 text-right font-medium">Status</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((entry) => {
                const statusMeta = STATUS_STYLE[entry.status];
                return (
                  <tr
                    key={entry.id}
                    className="border-b border-[var(--border-line)] last:border-b-0 hover:bg-[var(--bg-subtle)]"
                  >
                    <td className="whitespace-nowrap py-3 pl-4 pr-3 align-top font-mono text-xs tabular-nums text-[var(--ink-muted)]">
                      {entry.timestamp}
                    </td>
                    <td className="py-3 px-3 align-top">
                      <div className="text-sm font-medium text-[var(--ink-primary)]">
                        {entry.title}
                      </div>
                      <div className="mt-0.5 text-xs text-[var(--ink-muted)]">{entry.detail}</div>
                    </td>
                    <td
                      className={`whitespace-nowrap py-3 pl-3 pr-4 text-right align-top text-xs font-medium ${statusMeta.color}`}
                    >
                      {statusMeta.label}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
