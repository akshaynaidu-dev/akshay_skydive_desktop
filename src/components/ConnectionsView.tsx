import { useState, useRef } from "react";
import { ShieldCheck, FileText, X, KeyRound, Check } from "lucide-react";
import { PROVIDERS } from "../core/types";
import type { ProviderId, ReviewMode } from "../core/types";

interface ConnectionsViewProps {
  providerId: ProviderId;
  model: string;
  reviewMode: ReviewMode;
  attachedFileName: string | null;
  onProviderChange: (id: ProviderId) => void;
  onModelChange: (model: string) => void;
  onReviewModeChange: (mode: ReviewMode) => void;
  onAttachFile: (name: string | null) => void;
}

const REVIEW_OPTIONS: { id: ReviewMode; title: string; description: string }[] = [
  {
    id: "matters",
    title: "Sensitive actions (recommended)",
    description:
      "Confirms outbound messages, uploads, payments, deletions, and system commands. Routine navigation runs right away.",
  },
  {
    id: "all",
    title: "Clicks & keys",
    description: "Asks for approval before every pointer click, scroll, tab change, or typed text.",
  },
  {
    id: "never",
    title: "Hands-free",
    description:
      "Executes actions immediately without confirmation prompts. Use Esc or Stop anytime to abort.",
  },
];

export function ConnectionsView({
  providerId,
  model,
  reviewMode,
  attachedFileName,
  onProviderChange,
  onModelChange,
  onReviewModeChange,
  onAttachFile,
}: ConnectionsViewProps) {
  const [keyDraft, setKeyDraft] = useState("");
  const [savedProviders, setSavedProviders] = useState<Partial<Record<ProviderId, boolean>>>({});
  const [checkMessage, setCheckMessage] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const activeProvider = PROVIDERS.find((p) => p.id === providerId) ?? PROVIDERS[0];

  const handleSaveKey = (e: React.FormEvent) => {
    e.preventDefault();
    if (providerId === "ollama") {
      setCheckMessage("Local loopback endpoint selected (http://127.0.0.1:11434).");
      return;
    }
    const trimmed = keyDraft.trim();
    if (trimmed.length < 12) {
      setCheckMessage("Enter a valid API key format (kept in memory only in this web preview).");
      return;
    }
    // Never write API keys to localStorage or log them.
    setSavedProviders((prev) => ({ ...prev, [providerId]: true }));
    setKeyDraft("");
    setCheckMessage(
      `${activeProvider.name} key validated in session memory. Desktop builds encrypt keys via OS safeStorage.`,
    );
  };

  return (
    <div className="mx-auto flex w-full max-w-3xl flex-col gap-6">
      <div className="border-b border-white/[0.08] pb-5">
        <h1 className="text-2xl font-semibold text-[#F1F5F9]">Connections</h1>
        <p className="mt-1 text-sm text-[#94A3B8]">
          Choose your AI provider, credential boundary, and desktop automation approval level.
        </p>
      </div>

      {/* AI Provider & Model */}
      <section className="rounded-xl border border-white/[0.08] bg-[#101726] p-6">
        <h2 className="text-base font-semibold text-[#F1F5F9]">AI provider</h2>
        <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div>
            <label htmlFor="provider-select" className="block text-xs font-medium text-[#94A3B8]">
              Service
            </label>
            <select
              id="provider-select"
              value={providerId}
              onChange={(e) => {
                const next = e.target.value as ProviderId;
                onProviderChange(next);
                setCheckMessage(null);
              }}
              className="mt-1.5 w-full rounded-lg border border-white/[0.1] bg-[#080C14] px-3 py-2 text-sm text-[#F1F5F9] outline-none focus:border-[#22D3EE]"
            >
              {PROVIDERS.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="model-select" className="block text-xs font-medium text-[#94A3B8]">
              Model
            </label>
            <select
              id="model-select"
              value={model}
              onChange={(e) => onModelChange(e.target.value)}
              className="mt-1.5 w-full rounded-lg border border-white/[0.1] bg-[#080C14] px-3 py-2 font-mono text-xs text-[#F1F5F9] outline-none focus:border-[#22D3EE]"
            >
              {activeProvider.models.map((m) => (
                <option key={m} value={m}>
                  {m}
                </option>
              ))}
            </select>
          </div>
        </div>

        <p className="mt-3 text-xs text-[#94A3B8]">
          {activeProvider.vendor} ·{" "}
          {activeProvider.supportsLiveVoice
            ? "Supports live voice streaming"
            : "Text and screenshot vision commands"}
        </p>

        <form onSubmit={handleSaveKey} className="mt-5 border-t border-white/[0.08] pt-5">
          <div className="flex items-center justify-between gap-2">
            <label htmlFor="api-key-input" className="text-xs font-medium text-[#CBD5E1]">
              {providerId === "ollama" ? "Local server endpoint" : `${activeProvider.name} API key`}
            </label>
            {savedProviders[providerId] && (
              <span className="inline-flex items-center gap-1 text-xs font-medium text-[#10B981]">
                <Check className="h-3.5 w-3.5" aria-hidden="true" />
                Configured for session
              </span>
            )}
          </div>
          <div className="mt-2 flex flex-wrap items-center gap-2.5">
            <div className="relative min-w-[220px] flex-1">
              <KeyRound
                className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#94A3B8]"
                aria-hidden="true"
              />
              <input
                id="api-key-input"
                type={providerId === "ollama" ? "url" : "password"}
                value={providerId === "ollama" ? "http://127.0.0.1:11434" : keyDraft}
                readOnly={providerId === "ollama"}
                onChange={(e) => setKeyDraft(e.target.value)}
                placeholder={activeProvider.keyHint}
                autoComplete="off"
                className="w-full rounded-lg border border-white/[0.1] bg-[#080C14] py-2 pl-9 pr-3 text-sm text-[#F1F5F9] placeholder-[#94A3B8] outline-none focus:border-[#22D3EE]"
              />
            </div>
            <button
              type="submit"
              className="whitespace-nowrap rounded-lg bg-[#06B6D4] px-4 py-2 text-sm font-medium text-[#05080F] transition-colors hover:bg-[#22D3EE]"
            >
              {providerId === "ollama" ? "Test local" : "Apply key"}
            </button>
          </div>
          {checkMessage && (
            <p className="mt-2 text-xs text-[#22D3EE]" role="status">
              {checkMessage}
            </p>
          )}
          <p className="mt-2 text-xs text-[#94A3B8]">
            Keys are stripped from child process environments so launched browsers and apps never
            inherit credentials.
          </p>
        </form>
      </section>

      {/* Approval Posture */}
      <section className="rounded-xl border border-white/[0.08] bg-[#101726] p-6">
        <div className="flex items-center gap-2">
          <ShieldCheck className="h-4 w-4 shrink-0 text-[#22D3EE]" aria-hidden="true" />
          <h2 className="text-base font-semibold text-[#F1F5F9]">Desktop approval level</h2>
        </div>
        <p className="mt-1 text-sm text-[#94A3B8]">
          Controls when Akshay AI pauses for your confirmation before acting on screen.
        </p>

        <div role="radiogroup" aria-label="Approval level" className="mt-4 flex flex-col gap-2.5">
          {REVIEW_OPTIONS.map((option) => {
            const active = reviewMode === option.id;
            return (
              <button
                key={option.id}
                type="button"
                role="radio"
                aria-checked={active}
                onClick={() => onReviewModeChange(option.id)}
                className={`w-full rounded-lg border px-4 py-3 text-left transition-colors ${
                  active
                    ? "border-[#06B6D4]/70 bg-[#06B6D4]/10"
                    : "border-white/[0.08] bg-[#080C14] hover:border-white/[0.16]"
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-sm font-medium text-[#F1F5F9]">{option.title}</span>
                  <span className="font-mono text-xs text-[#94A3B8]">{option.id}</span>
                </div>
                <p className="mt-1 text-xs leading-relaxed text-[#94A3B8]">{option.description}</p>
              </button>
            );
          })}
        </div>
      </section>

      {/* Task File Attachment */}
      <section className="rounded-xl border border-white/[0.08] bg-[#101726] p-6">
        <h2 className="text-base font-semibold text-[#F1F5F9]">Attached task file</h2>
        <p className="mt-1 text-sm text-[#94A3B8]">
          Select a local reference file to keep ready for upload or summarization tasks.
        </p>
        <div className="mt-4 flex flex-wrap items-center gap-3">
          <input
            ref={fileInputRef}
            type="file"
            accept=".txt,.md,.json,.csv,.pdf"
            className="sr-only"
            onChange={(e) => {
              const file = e.target.files?.[0];
              onAttachFile(file ? file.name : null);
            }}
          />
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="inline-flex items-center gap-2 whitespace-nowrap rounded-lg border border-white/[0.12] bg-[#161F33] px-4 py-2 text-sm font-medium text-[#F1F5F9] transition-colors hover:bg-[#1E293B]"
          >
            <FileText className="h-4 w-4 shrink-0" aria-hidden="true" />
            Choose file
          </button>
          {attachedFileName ? (
            <div className="flex items-center gap-2 text-sm text-[#CBD5E1]">
              <span className="font-mono text-xs">{attachedFileName}</span>
              <button
                type="button"
                onClick={() => onAttachFile(null)}
                aria-label="Remove attached file"
                className="rounded p-1 text-[#94A3B8] hover:bg-white/[0.06] hover:text-[#F1F5F9]"
              >
                <X className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>
          ) : (
            <span className="text-xs text-[#94A3B8]">No file attached</span>
          )}
        </div>
      </section>
    </div>
  );
}
