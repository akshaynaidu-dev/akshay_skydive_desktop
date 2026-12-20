import { useState } from "react";
import { Mic, Volume2, VolumeX, Check } from "lucide-react";
import { isValidAssistantName, cleanAssistantName, buildWakePhrases } from "../core/intentEngine";
import type { WakeMode } from "../core/types";

interface VoiceViewProps {
  assistantName: string;
  wakeMode: WakeMode;
  wakeEnabled: boolean;
  soundEnabled: boolean;
  speakReplies: boolean;
  language: string;
  onRename: (next: string) => void;
  onWakeModeChange: (mode: WakeMode) => void;
  onToggleWake: (enable: boolean) => void;
  onSoundChange: (next: boolean) => void;
  onSpeakRepliesChange: (next: boolean) => void;
  onLanguageChange: (next: string) => void;
}

export function VoiceView({
  assistantName,
  wakeMode,
  wakeEnabled,
  soundEnabled,
  speakReplies,
  language,
  onRename,
  onWakeModeChange,
  onToggleWake,
  onSoundChange,
  onSpeakRepliesChange,
  onLanguageChange,
}: VoiceViewProps) {
  const [nameDraft, setNameDraft] = useState(assistantName);
  const [nameError, setNameError] = useState("");
  const [savedNotice, setSavedNotice] = useState(false);
  const [consentOpen, setConsentOpen] = useState(false);

  const wakePhrases = buildWakePhrases(assistantName).slice(0, 4);

  const handleSaveName = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = cleanAssistantName(nameDraft);
    if (!isValidAssistantName(cleaned)) {
      setNameError("Use 2–24 letters, spaces, apostrophes, or hyphens only.");
      return;
    }
    setNameError("");
    onRename(cleaned);
    setSavedNotice(true);
    window.setTimeout(() => setSavedNotice(false), 2000);
  };

  return (
    <div className="mx-auto flex w-full max-w-3xl flex-col gap-6">
      <div className="border-b border-[var(--border-line)] pb-5">
        <h1 className="text-2xl font-semibold text-[var(--ink-primary)]">Voice</h1>
        <p className="mt-1 text-sm text-[var(--ink-muted)]">
          Configure wake-word listening, spoken replies, and multilingual recognition.
        </p>
      </div>

      <section className="rounded-xl border border-[var(--border-line)] bg-[var(--bg-surface)] p-6">
        <h2 className="text-base font-semibold text-[var(--ink-primary)]">Assistant name</h2>
        <p className="mt-1 text-sm text-[var(--ink-muted)]">
          Used as both the visible label and wake word across English, Hindi, and Hinglish.
        </p>
        <form onSubmit={handleSaveName} className="mt-4 flex flex-wrap items-start gap-3">
          <div className="min-w-[200px] flex-1">
            <label htmlFor="assistant-name-input" className="sr-only">
              Assistant name
            </label>
            <input
              id="assistant-name-input"
              type="text"
              maxLength={24}
              value={nameDraft}
              onChange={(e) => {
                setNameDraft(e.target.value);
                if (nameError) setNameError("");
              }}
              placeholder="Akshay"
              className="w-full rounded-lg border border-[var(--border-strong)] bg-[var(--bg-canvas)] px-3.5 py-2 text-sm text-[var(--ink-primary)] placeholder-[var(--ink-muted)] outline-none focus:border-[var(--accent-bright)]"
            />
            {nameError && (
              <p className="mt-1.5 text-xs text-[var(--status-stop)]" role="alert">
                {nameError}
              </p>
            )}
          </div>
          <button
            type="submit"
            className="inline-flex items-center gap-2 whitespace-nowrap rounded-lg bg-[var(--accent)] px-4 py-2 text-sm font-medium text-[var(--accent-ink)] transition-colors hover:bg-[var(--accent-bright)]"
          >
            {savedNotice && <Check className="h-4 w-4 shrink-0" aria-hidden="true" />}
            {savedNotice ? "Saved" : "Save"}
          </button>
        </form>
        <p className="mt-3 text-xs text-[var(--ink-muted)]">
          Active wake triggers: {wakePhrases.join(" · ")}
        </p>
      </section>

      <section className="rounded-xl border border-[var(--border-line)] bg-[var(--bg-surface)] p-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <h2 className="text-base font-semibold text-[var(--ink-primary)]">
              Hey {assistantName}
            </h2>
            <p className="mt-1 max-w-lg text-sm text-[var(--ink-muted)]">
              Windows uses local System.Speech with UTF-8 stdin wake phrases. macOS and Linux
              support AI voice streaming and typed commands.
            </p>
          </div>
          <span
            className={`text-xs font-medium ${
              wakeEnabled ? "text-[var(--status-ok)]" : "text-[var(--ink-muted)]"
            }`}
          >
            {wakeEnabled ? "Listening armed" : "Standby off"}
          </span>
        </div>

        <div
          role="radiogroup"
          aria-label="Wake word mode"
          className="mt-4 inline-flex rounded-lg border border-[var(--border-line)] bg-[var(--bg-rail)] p-1"
        >
          <button
            type="button"
            role="radio"
            aria-checked={wakeMode === "local"}
            onClick={() => onWakeModeChange("local")}
            className={`whitespace-nowrap rounded-md px-3.5 py-1.5 text-sm font-medium transition-colors ${
              wakeMode === "local"
                ? "bg-[var(--bg-elevated)] text-[var(--ink-primary)]"
                : "text-[var(--ink-muted)] hover:text-[var(--ink-primary)]"
            }`}
          >
            Local commands
          </button>
          <button
            type="button"
            role="radio"
            aria-checked={wakeMode === "live"}
            onClick={() => onWakeModeChange("live")}
            className={`whitespace-nowrap rounded-md px-3.5 py-1.5 text-sm font-medium transition-colors ${
              wakeMode === "live"
                ? "bg-[var(--bg-elevated)] text-[var(--ink-primary)]"
                : "text-[var(--ink-muted)] hover:text-[var(--ink-primary)]"
            }`}
          >
            AI voice
          </button>
        </div>

        <div className="mt-4 flex flex-wrap items-center gap-3">
          {wakeEnabled ? (
            <button
              type="button"
              onClick={() => onToggleWake(false)}
              className="inline-flex items-center gap-2 whitespace-nowrap rounded-lg border border-[var(--status-stop)]/40 bg-[var(--status-stop)]/10 px-4 py-2 text-sm font-medium text-[var(--status-stop-ink)] transition-colors hover:bg-[var(--status-stop)]/20"
            >
              Disable wake word
            </button>
          ) : (
            <button
              type="button"
              onClick={() => setConsentOpen(true)}
              className="inline-flex items-center gap-2 whitespace-nowrap rounded-lg bg-[var(--accent)] px-4 py-2 text-sm font-medium text-[var(--accent-ink)] transition-colors hover:bg-[var(--accent-bright)]"
            >
              <Mic className="h-4 w-4 shrink-0" aria-hidden="true" />
              Enable “Hey {assistantName}”
            </button>
          )}
          <span className="text-xs text-[var(--ink-muted)]">
            {wakeMode === "local"
              ? "Zero-cost local commands · microphone audio stays on device"
              : "Starts live voice stream only after wake word confirmation"}
          </span>
        </div>

        {consentOpen && (
          <div
            role="dialog"
            aria-label={`Enable Hey ${assistantName}?`}
            className="mt-5 rounded-lg border border-[var(--accent)]/50 bg-[var(--bg-canvas)] p-4"
          >
            <h3 className="text-sm font-semibold text-[var(--ink-primary)]">
              Confirm microphone listening
            </h3>
            <p className="mt-1 text-xs leading-relaxed text-[var(--ink-muted)]">
              Enabling “Hey {assistantName}” listens locally until you press Stop, say “stop” or
              “ruko”, or close the app.
            </p>
            <div className="mt-3 flex items-center gap-2.5">
              <button
                type="button"
                onClick={() => {
                  setConsentOpen(false);
                  onToggleWake(true);
                }}
                className="whitespace-nowrap rounded-lg bg-[var(--accent)] px-3.5 py-1.5 text-xs font-medium text-[var(--accent-ink)] hover:bg-[var(--accent-bright)]"
              >
                Allow and enable
              </button>
              <button
                type="button"
                onClick={() => setConsentOpen(false)}
                className="whitespace-nowrap rounded-lg border border-[var(--border-strong)] px-3.5 py-1.5 text-xs font-medium text-[var(--ink-secondary)] hover:bg-[var(--bg-subtle)]"
              >
                Cancel
              </button>
            </div>
          </div>
        )}
      </section>

      <section className="divide-y divide-[var(--border-line)] rounded-xl border border-[var(--border-line)] bg-[var(--bg-surface)]">
        <div className="flex items-center justify-between gap-4 p-5">
          <div>
            <h3 className="text-sm font-medium text-[var(--ink-primary)]">
              Recognition language
            </h3>
            <p className="mt-0.5 text-xs text-[var(--ink-muted)]">
              Hinglish replies stay in Latin letters for readability.
            </p>
          </div>
          <label htmlFor="language-select" className="sr-only">
            Recognition language
          </label>
          <select
            id="language-select"
            value={language}
            onChange={(e) => onLanguageChange(e.target.value)}
            className="rounded-lg border border-[var(--border-strong)] bg-[var(--bg-canvas)] px-3 py-2 text-sm text-[var(--ink-primary)] outline-none focus:border-[var(--accent-bright)]"
          >
            <option value="auto">Auto (English · Hindi · Hinglish)</option>
            <option value="en">English</option>
            <option value="hi">Hindi (हिन्दी)</option>
            <option value="hinglish">Hinglish</option>
          </select>
        </div>

        <label className="flex cursor-pointer items-center justify-between gap-4 p-5">
          <div>
            <span className="block text-sm font-medium text-[var(--ink-primary)]">
              Activation chime
            </span>
            <span className="mt-0.5 block text-xs text-[var(--ink-muted)]">
              Play a short confirmation tone when {assistantName} hears you.
            </span>
          </div>
          <input
            type="checkbox"
            checked={soundEnabled}
            onChange={(e) => onSoundChange(e.target.checked)}
            className="h-4 w-4 accent-[var(--accent)]"
          />
        </label>

        <label className="flex cursor-pointer items-center justify-between gap-4 p-5">
          <div className="flex items-center gap-3">
            {speakReplies ? (
              <Volume2 className="h-4 w-4 shrink-0 text-[var(--accent-bright)]" aria-hidden="true" />
            ) : (
              <VolumeX className="h-4 w-4 shrink-0 text-[var(--ink-muted)]" aria-hidden="true" />
            )}
            <div>
              <span className="block text-sm font-medium text-[var(--ink-primary)]">
                Spoken replies
              </span>
              <span className="mt-0.5 block text-xs text-[var(--ink-muted)]">
                Read text responses aloud (uses browser speech here; System.Speech or macOS say on desktop).
              </span>
            </div>
          </div>
          <input
            type="checkbox"
            checked={speakReplies}
            onChange={(e) => onSpeakRepliesChange(e.target.checked)}
            className="h-4 w-4 accent-[var(--accent)]"
          />
        </label>
      </section>
    </div>
  );
}
