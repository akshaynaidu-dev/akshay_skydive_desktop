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
  done: { label: "Completed", color: "text-[#10B981]" },
  pending: { label: "Pending", color: "text-[#F59E0B]" },
  denied: { label: "Denied", color: "text-[#94A3B8]" },
  stopped: { label: "Stopped", color: "text-[#EF4444]" },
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
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-white/[0.08] pb-5">
        <div>
          <h1 className="text-2xl font-semibold text-[#F1F5F9]">Activity</h1>
          <p className="mt-1 text-sm text-[#94A3B8]">
            Chronological log of commands, approval reviews, and stop events.
          </p>
        </div>
        <button
          type="button"
          onClick={onClear}
          disabled={entries.length === 0}
          className="inline-flex items-center gap-2 whitespace-nowrap rounded-lg border border-white/[0.1] bg-[#101726] px-3.5 py-2 text-sm font-medium text-[#CBD5E1] transition-colors hover:bg-[#161F33] disabled:cursor-not-allowed disabled:opacity-40"
        >
          <Trash2 className="h-4 w-4 shrink-0" aria-hidden="true" />
          Clear log
        </button>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div
          role="tablist"
          aria-label="Filter activity"
          className="flex flex-wrap items-center gap-1 rounded-lg bg-[#05080F] p-1 border border-white/[0.08]"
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
                  ? "bg-[#161F33] text-[#F1F5F9]"
                  : "text-[#94A3B8] hover:text-[#F1F5F9]"
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>

        <label className="flex min-w-[220px] items-center gap-2 rounded-lg border border-white/[0.08] bg-[#101726] px-3 py-1.5">
          <Search className="h-4 w-4 shrink-0 text-[#94A3B8]" aria-hidden="true" />
          <span className="sr-only">Search activity log</span>
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Filter entries…"
            className="w-full bg-transparent text-sm text-[#F1F5F9] placeholder-[#94A3B8] outline-none"
          />
        </label>
      </div>

      {filtered.length === 0 ? (
        <div className="rounded-xl border border-white/[0.08] bg-[#101726] px-6 py-12 text-center">
          <p className="text-sm font-medium text-[#F1F5F9]">No matching activity</p>
          <p className="mt-1 text-sm text-[#94A3B8]">
            {entries.length === 0
              ? "Run a command from Home or the Floating bar to record session events."
              : "Try clearing the search query or selecting a different filter."}
          </p>
        </div>
      ) : (
        <div className="overflow-x-auto rounded-xl border border-white/[0.08] bg-[#101726]">
          <table className="w-full border-collapse text-left">
            <thead>
              <tr className="border-b border-white/[0.08] text-xs font-medium text-[#94A3B8]">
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
                    className="border-b border-white/[0.06] last:border-b-0 hover:bg-white/[0.02]"
                  >
                    <td className="whitespace-nowrap py-3 pl-4 pr-3 align-top font-mono text-xs tabular-nums text-[#94A3B8]">
                      {entry.timestamp}
                    </td>
                    <td className="py-3 px-3 align-top">
                      <div className="text-sm font-medium text-[#F1F5F9]">{entry.title}</div>
                      <div className="mt-0.5 text-xs text-[#94A3B8]">{entry.detail}</div>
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
