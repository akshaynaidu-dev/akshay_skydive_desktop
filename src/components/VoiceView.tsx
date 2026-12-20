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
      <div className="border-b border-white/[0.08] pb-5">
        <h1 className="text-2xl font-semibold text-[#F1F5F9]">Voice</h1>
        <p className="mt-1 text-sm text-[#94A3B8]">
          Configure wake-word listening, spoken replies, and multilingual recognition.
        </p>
      </div>

      {/* Assistant Name / Wake Word */}
      <section className="rounded-xl border border-white/[0.08] bg-[#101726] p-6">
        <h2 className="text-base font-semibold text-[#F1F5F9]">Assistant name</h2>
        <p className="mt-1 text-sm text-[#94A3B8]">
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
              className="w-full rounded-lg border border-white/[0.1] bg-[#080C14] px-3.5 py-2 text-sm text-[#F1F5F9] placeholder-[#94A3B8] outline-none focus:border-[#22D3EE]"
            />
            {nameError && (
              <p className="mt-1.5 text-xs text-[#FCA5A5]" role="alert">
                {nameError}
              </p>
            )}
          </div>
          <button
            type="submit"
            className="inline-flex items-center gap-2 whitespace-nowrap rounded-lg bg-[#06B6D4] px-4 py-2 text-sm font-medium text-[#05080F] transition-colors hover:bg-[#22D3EE]"
          >
            {savedNotice && <Check className="h-4 w-4 shrink-0" aria-hidden="true" />}
            {savedNotice ? "Saved" : "Save"}
          </button>
        </form>
        <p className="mt-3 text-xs text-[#94A3B8]">
          Active wake triggers: {wakePhrases.join(" · ")}
        </p>
      </section>

      {/* Wake Mode */}
      <section className="rounded-xl border border-white/[0.08] bg-[#101726] p-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <h2 className="text-base font-semibold text-[#F1F5F9]">
              Hey {assistantName}
            </h2>
            <p className="mt-1 max-w-lg text-sm text-[#94A3B8]">
              Windows uses local System.Speech with UTF-8 stdin wake phrases. macOS and Linux
              support AI voice streaming and typed commands.
            </p>
          </div>
          <span
            className={`text-xs font-medium ${wakeEnabled ? "text-[#10B981]" : "text-[#94A3B8]"}`}
          >
            {wakeEnabled ? "Listening armed" : "Standby off"}
          </span>
        </div>

        <div
          role="radiogroup"
          aria-label="Wake word mode"
          className="mt-4 inline-flex rounded-lg border border-white/[0.08] bg-[#05080F] p-1"
        >
          <button
            type="button"
            role="radio"
            aria-checked={wakeMode === "local"}
            onClick={() => onWakeModeChange("local")}
            className={`whitespace-nowrap rounded-md px-3.5 py-1.5 text-sm font-medium transition-colors ${
              wakeMode === "local"
                ? "bg-[#161F33] text-[#F1F5F9]"
                : "text-[#94A3B8] hover:text-[#F1F5F9]"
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
                ? "bg-[#161F33] text-[#F1F5F9]"
                : "text-[#94A3B8] hover:text-[#F1F5F9]"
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
              className="inline-flex items-center gap-2 whitespace-nowrap rounded-lg border border-[#EF4444]/40 bg-[#EF4444]/10 px-4 py-2 text-sm font-medium text-[#FCA5A5] transition-colors hover:bg-[#EF4444]/20"
            >
              Disable wake word
            </button>
          ) : (
            <button
              type="button"
              onClick={() => setConsentOpen(true)}
              className="inline-flex items-center gap-2 whitespace-nowrap rounded-lg bg-[#06B6D4] px-4 py-2 text-sm font-medium text-[#05080F] transition-colors hover:bg-[#22D3EE]"
            >
              <Mic className="h-4 w-4 shrink-0" aria-hidden="true" />
              Enable “Hey {assistantName}”
            </button>
          )}
          <span className="text-xs text-[#94A3B8]">
            {wakeMode === "local"
              ? "Zero-cost local commands · microphone audio stays on device"
              : "Starts live voice stream only after wake word confirmation"}
          </span>
        </div>

        {consentOpen && (
          <div
            role="dialog"
            aria-label={`Enable Hey ${assistantName}?`}
            className="mt-5 rounded-lg border border-[#06B6D4]/40 bg-[#080C14] p-4"
          >
            <h3 className="text-sm font-semibold text-[#F1F5F9]">
              Confirm microphone listening
            </h3>
            <p className="mt-1 text-xs leading-relaxed text-[#94A3B8]">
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
                className="whitespace-nowrap rounded-lg bg-[#06B6D4] px-3.5 py-1.5 text-xs font-medium text-[#05080F] hover:bg-[#22D3EE]"
              >
                Allow and enable
              </button>
              <button
                type="button"
                onClick={() => setConsentOpen(false)}
                className="whitespace-nowrap rounded-lg border border-white/[0.1] px-3.5 py-1.5 text-xs font-medium text-[#CBD5E1] hover:bg-white/[0.04]"
              >
                Cancel
              </button>
            </div>
          </div>
        )}
      </section>

      {/* Audio & Language Preferences */}
      <section className="divide-y divide-white/[0.08] rounded-xl border border-white/[0.08] bg-[#101726]">
        <div className="flex items-center justify-between gap-4 p-5">
          <div>
            <h3 className="text-sm font-medium text-[#F1F5F9]">Recognition language</h3>
            <p className="mt-0.5 text-xs text-[#94A3B8]">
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
            className="rounded-lg border border-white/[0.1] bg-[#080C14] px-3 py-2 text-sm text-[#F1F5F9] outline-none focus:border-[#22D3EE]"
          >
            <option value="auto">Auto (English · Hindi · Hinglish)</option>
            <option value="en">English</option>
            <option value="hi">Hindi (हिन्दी)</option>
            <option value="hinglish">Hinglish</option>
          </select>
        </div>

        <label className="flex cursor-pointer items-center justify-between gap-4 p-5">
          <div>
            <span className="block text-sm font-medium text-[#F1F5F9]">Activation chime</span>
            <span className="mt-0.5 block text-xs text-[#94A3B8]">
              Play a short confirmation tone when {assistantName} hears you.
            </span>
          </div>
          <input
            type="checkbox"
            checked={soundEnabled}
            onChange={(e) => onSoundChange(e.target.checked)}
            className="h-4 w-4 accent-[#06B6D4]"
          />
        </label>

        <label className="flex cursor-pointer items-center justify-between gap-4 p-5">
          <div className="flex items-center gap-3">
            {speakReplies ? (
              <Volume2 className="h-4 w-4 shrink-0 text-[#22D3EE]" aria-hidden="true" />
            ) : (
              <VolumeX className="h-4 w-4 shrink-0 text-[#94A3B8]" aria-hidden="true" />
            )}
            <div>
              <span className="block text-sm font-medium text-[#F1F5F9]">Spoken replies</span>
              <span className="mt-0.5 block text-xs text-[#94A3B8]">
                Read text responses aloud (uses browser speech here; System.Speech or macOS say on desktop).
              </span>
            </div>
          </div>
          <input
            type="checkbox"
            checked={speakReplies}
            onChange={(e) => onSpeakRepliesChange(e.target.checked)}
            className="h-4 w-4 accent-[#06B6D4]"
          />
        </label>
      </section>
    </div>
  );
}
