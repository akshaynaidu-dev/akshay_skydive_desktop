/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect, useCallback, useRef } from "react";
import {
  Home,
  Mic,
  Link2,
  Clock,
  PanelBottom,
  Settings,
  ArrowUp,
  OctagonX,
  ExternalLink,
  Menu,
  X,
} from "lucide-react";
import { WaveformCanvas } from "./components/WaveformCanvas";
import { ApprovalReviewCard } from "./components/ApprovalReviewCard";
import { FloatingCommandBar } from "./components/FloatingCommandBar";
import { VoiceView } from "./components/VoiceView";
import { ConnectionsView } from "./components/ConnectionsView";
import { ActivityView } from "./components/ActivityView";
import { SettingsView } from "./components/SettingsView";
import {
  DEFAULT_ASSISTANT_NAME,
  formatTimestamp,
  isSafeHttpsUrl,
  parseCommand,
  shouldRequireApproval,
} from "./core/intentEngine";
import {
  MULTILINGUAL_STARTERS,
  PROVIDERS,
  THEMES,
  type ActivityEntry,
  type AssistantPhase,
  type NavTab,
  type PendingApproval,
  type ProviderId,
  type ReviewMode,
  type TargetOS,
  type ThemeId,
  type WakeMode,
} from "./core/types";

const STORAGE_KEY = "akshay_ai_console_v1";

interface PersistedPrefs {
  assistantName: string;
  wakeMode: WakeMode;
  soundEnabled: boolean;
  speakReplies: boolean;
  language: string;
  providerId: ProviderId;
  model: string;
  reviewMode: ReviewMode;
  targetOS: TargetOS;
  theme: ThemeId;
  entries: ActivityEntry[];
}

function createInitialEntries(): ActivityEntry[] {
  return [
    {
      id: "init-1",
      timestamp: "09:12:04",
      category: "system",
      title: "Approval guard initialized",
      detail: "Default mode set to Sensitive actions (matters) for outbound and destructive commands.",
      status: "done",
    },
    {
      id: "init-2",
      timestamp: "09:12:06",
      category: "system",
      title: "Wake grammar loaded",
      detail: "Multilingual parser ready for English, Hindi, and Hinglish commands.",
      status: "done",
    },
  ];
}

function loadPrefs(): PersistedPrefs {
  const defaults: PersistedPrefs = {
    assistantName: DEFAULT_ASSISTANT_NAME,
    wakeMode: "local",
    soundEnabled: true,
    speakReplies: false,
    language: "auto",
    providerId: "gemini",
    model: PROVIDERS[0].defaultModel,
    reviewMode: "matters",
    targetOS: "win32",
    theme: "obsidian",
    entries: createInitialEntries(),
  };

  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return defaults;
    const parsed = JSON.parse(raw) as Partial<PersistedPrefs>;
    const providerId = PROVIDERS.some((p) => p.id === parsed.providerId)
      ? (parsed.providerId as ProviderId)
      : defaults.providerId;
    const provider = PROVIDERS.find((p) => p.id === providerId) ?? PROVIDERS[0];
    const theme = THEMES.some((t) => t.id === parsed.theme)
      ? (parsed.theme as ThemeId)
      : defaults.theme;
    return {
      assistantName:
        typeof parsed.assistantName === "string" && parsed.assistantName.trim()
          ? parsed.assistantName.trim()
          : defaults.assistantName,
      wakeMode: parsed.wakeMode === "live" ? "live" : "local",
      soundEnabled: typeof parsed.soundEnabled === "boolean" ? parsed.soundEnabled : true,
      speakReplies: typeof parsed.speakReplies === "boolean" ? parsed.speakReplies : false,
      language: typeof parsed.language === "string" ? parsed.language : "auto",
      providerId,
      model:
        typeof parsed.model === "string" && provider.models.includes(parsed.model)
          ? parsed.model
          : provider.defaultModel,
      reviewMode:
        parsed.reviewMode === "all" || parsed.reviewMode === "never" || parsed.reviewMode === "matters"
          ? parsed.reviewMode
          : "matters",
      targetOS: parsed.targetOS === "darwin" ? "darwin" : "win32",
      theme,
      entries: Array.isArray(parsed.entries) ? parsed.entries : defaults.entries,
    };
  } catch {
    return defaults;
  }
}

function playChime(enabled: boolean, kind: "on" | "off" = "on") {
  if (!enabled || typeof window === "undefined") return;
  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(kind === "on" ? 587 : 392, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(kind === "on" ? 880 : 293, ctx.currentTime + 0.11);
    gain.gain.setValueAtTime(0.05, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.16);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.18);
  } catch {
    // Ignore autoplay errors when user hasn't interacted yet.
  }
}

function speakText(enabled: boolean, text: string) {
  if (!enabled || typeof window === "undefined" || !("speechSynthesis" in window)) return;
  try {
    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(text.slice(0, 260));
    utter.rate = 1.02;
    window.speechSynthesis.speak(utter);
  } catch {
    // Speech synthesis unavailable in headless browser environments.
  }
}

const NAV_ITEMS: { id: NavTab; label: string; icon: typeof Home }[] = [
  { id: "home", label: "Home", icon: Home },
  { id: "voice", label: "Voice", icon: Mic },
  { id: "connections", label: "Connections", icon: Link2 },
  { id: "activity", label: "Activity", icon: Clock },
];

export default function App() {
  const initial = useRef<PersistedPrefs | null>(null);
  if (!initial.current) initial.current = loadPrefs();

  const [activeTab, setActiveTab] = useState<NavTab>("home");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [assistantName, setAssistantName] = useState(initial.current.assistantName);
  const [wakeMode, setWakeMode] = useState<WakeMode>(initial.current.wakeMode);
  const [wakeEnabled, setWakeEnabled] = useState(false);
  const [soundEnabled, setSoundEnabled] = useState(initial.current.soundEnabled);
  const [speakReplies, setSpeakReplies] = useState(initial.current.speakReplies);
  const [language, setLanguage] = useState(initial.current.language);
  const [providerId, setProviderId] = useState<ProviderId>(initial.current.providerId);
  const [model, setModel] = useState(initial.current.model);
  const [reviewMode, setReviewMode] = useState<ReviewMode>(initial.current.reviewMode);
  const [targetOS, setTargetOS] = useState<TargetOS>(initial.current.targetOS);
  const [theme, setTheme] = useState<ThemeId>(initial.current.theme);
  const [attachedFileName, setAttachedFileName] = useState<string | null>(null);
  const [entries, setEntries] = useState<ActivityEntry[]>(initial.current.entries);

  const [prompt, setPrompt] = useState("");
  const [phase, setPhase] = useState<AssistantPhase>("idle");
  const [statusMessage, setStatusMessage] = useState("");
  const [latestReply, setLatestReply] = useState<{
    text: string;
    targetUrl?: string;
    command: string;
  } | null>(null);
  const [pendingApproval, setPendingApproval] = useState<PendingApproval | null>(null);
  const [floatingOpen, setFloatingOpen] = useState(false);

  const timerRef = useRef<number | null>(null);
  const recognitionRef = useRef<{ stop: () => void } | null>(null);

  useEffect(() => {
    const meta = THEMES.find((t) => t.id === theme) ?? THEMES[0];
    document.documentElement.dataset.theme = theme;
    document.documentElement.classList.toggle("dark", meta.isDark);
  }, [theme]);

  useEffect(() => {
    const payload: PersistedPrefs = {
      assistantName,
      wakeMode,
      soundEnabled,
      speakReplies,
      language,
      providerId,
      model,
      reviewMode,
      targetOS,
      theme,
      entries: entries.slice(0, 100),
    };
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    } catch {
      // Ignore storage quota errors.
    }
  }, [
    assistantName,
    wakeMode,
    soundEnabled,
    speakReplies,
    language,
    providerId,
    model,
    reviewMode,
    targetOS,
    theme,
    entries,
  ]);

  const appendEntry = useCallback(
    (
      category: ActivityEntry["category"],
      title: string,
      detail: string,
      status: ActivityEntry["status"],
    ) => {
      const next: ActivityEntry = {
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        timestamp: formatTimestamp(),
        category,
        title,
        detail,
        status,
      };
      setEntries((prev) => [next, ...prev]);
    },
    [],
  );

  const clearPendingTimer = useCallback(() => {
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }
  }, []);

  const handleEmergencyStop = useCallback(() => {
    clearPendingTimer();
    try {
      recognitionRef.current?.stop();
    } catch {
      // Ignore recognition stop errors.
    }
    recognitionRef.current = null;
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      window.speechSynthesis.cancel();
    }
    setPendingApproval(null);
    setWakeEnabled(false);
    setPhase("stopped");
    setStatusMessage("Session stopped. All pending actions cleared.");
    playChime(soundEnabled, "off");
    appendEntry(
      "stopped",
      "Emergency Stop triggered",
      "Cancelled active listening, streams, and queued automation.",
      "stopped",
    );
    timerRef.current = window.setTimeout(() => {
      setPhase("idle");
      setStatusMessage("");
    }, 2200);
  }, [appendEntry, clearPendingTimer, soundEnabled]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        if (phase !== "idle" || pendingApproval || wakeEnabled) {
          e.preventDefault();
          handleEmergencyStop();
        }
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [handleEmergencyStop, pendingApproval, phase, wakeEnabled]);

  const executeCommand = useCallback(
    (raw: string) => {
      const trimmed = raw.trim();
      if (!trimmed) return;
      clearPendingTimer();

      const parsed = parseCommand(trimmed, assistantName);
      if (parsed.intent === "stop") {
        handleEmergencyStop();
        return;
      }

      if (shouldRequireApproval(parsed, reviewMode)) {
        const approval: PendingApproval = {
          id: `${Date.now()}-approval`,
          command: trimmed,
          actionSummary: parsed.summary,
          riskReason:
            parsed.riskReason ??
            "This action interacts with your desktop and requires confirmation under the current approval setting.",
          matchedRule: parsed.matchedRule ?? "desktop-action",
          targetUrl: parsed.targetUrl,
        };
        setPendingApproval(approval);
        setPhase("review");
        setStatusMessage("Paused for confirmation before acting.");
        appendEntry(
          "approval",
          "Approval requested",
          `${trimmed} · rule: ${approval.matchedRule}`,
          "pending",
        );
        return;
      }

      playChime(soundEnabled, "on");
      setPendingApproval(null);
      setPhase("thinking");
      setStatusMessage(`Processing “${trimmed}”`);

      timerRef.current = window.setTimeout(() => {
        setPhase("speaking");
        setStatusMessage(parsed.summary);
        setLatestReply({
          command: trimmed,
          text: parsed.summary,
          targetUrl: parsed.targetUrl,
        });
        speakText(speakReplies, parsed.summary);
        appendEntry("command", trimmed, parsed.summary, "done");
        timerRef.current = window.setTimeout(() => {
          setPhase("idle");
          setStatusMessage("");
        }, 1600);
      }, 280);
    },
    [
      appendEntry,
      assistantName,
      clearPendingTimer,
      handleEmergencyStop,
      reviewMode,
      soundEnabled,
      speakReplies,
    ],
  );

  const handleToggleListening = useCallback(() => {
    if (phase === "listening") {
      try {
        recognitionRef.current?.stop();
      } catch {
        // Ignore stop errors.
      }
      recognitionRef.current = null;
      setPhase("idle");
      setStatusMessage("");
      return;
    }

    clearPendingTimer();
    playChime(soundEnabled, "on");
    setPhase("listening");
    setStatusMessage(`Listening for “Hey ${assistantName}” or a command…`);

    const SpeechRec =
      typeof window !== "undefined"
        ? (
            window as unknown as {
              SpeechRecognition?: new () => {
                lang: string;
                interimResults: boolean;
                maxAlternatives: number;
                onresult:
                  | ((e: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void)
                  | null;
                onerror: (() => void) | null;
                onend: (() => void) | null;
                start: () => void;
                stop: () => void;
              };
              webkitSpeechRecognition?: new () => {
                lang: string;
                interimResults: boolean;
                maxAlternatives: number;
                onresult:
                  | ((e: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void)
                  | null;
                onerror: (() => void) | null;
                onend: (() => void) | null;
                start: () => void;
                stop: () => void;
              };
            }
          ).SpeechRecognition ||
          (
            window as unknown as {
              webkitSpeechRecognition?: new () => {
                lang: string;
                interimResults: boolean;
                maxAlternatives: number;
                onresult:
                  | ((e: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void)
                  | null;
                onerror: (() => void) | null;
                onend: (() => void) | null;
                start: () => void;
                stop: () => void;
              };
            }
          ).webkitSpeechRecognition
        : undefined;

    if (SpeechRec) {
      try {
        const rec = new SpeechRec();
        rec.lang = language === "hi" ? "hi-IN" : "en-US";
        rec.interimResults = false;
        rec.maxAlternatives = 1;
        rec.onresult = (event) => {
          const transcript = event.results?.[0]?.[0]?.transcript;
          if (transcript) {
            setPrompt(transcript);
            executeCommand(transcript);
          }
        };
        rec.onerror = () => {
          setPhase("idle");
          setStatusMessage("Microphone unavailable. You can type commands below.");
        };
        rec.onend = () => {
          recognitionRef.current = null;
        };
        recognitionRef.current = rec;
        rec.start();
        return;
      } catch {
        // Fallback when browser denies SpeechRecognition start.
      }
    }

    timerRef.current = window.setTimeout(() => {
      setPhase("idle");
      setStatusMessage(
        "Voice capture requires desktop or browser microphone access. Type or pick a starter below.",
      );
    }, 1800);
  }, [assistantName, clearPendingTimer, executeCommand, language, phase, soundEnabled]);

  const handleApprovePending = () => {
    if (!pendingApproval) return;
    const item = pendingApproval;
    setPendingApproval(null);
    setPhase("speaking");
    const doneText = `Approved and completed: ${item.command}`;
    setStatusMessage(doneText);
    setLatestReply({
      command: item.command,
      text: doneText,
      targetUrl: item.targetUrl,
    });
    speakText(speakReplies, doneText);
    appendEntry("approval", `Approved: ${item.command}`, item.actionSummary, "done");
    timerRef.current = window.setTimeout(() => {
      setPhase("idle");
      setStatusMessage("");
    }, 1800);
  };

  const handleDenyPending = () => {
    if (!pendingApproval) return;
    const item = pendingApproval;
    setPendingApproval(null);
    setPhase("idle");
    setStatusMessage("Action denied. Nothing was changed.");
    appendEntry("approval", `Denied: ${item.command}`, "User declined confirmation prompt.", "denied");
  };

  const activeProvider = PROVIDERS.find((p) => p.id === providerId) ?? PROVIDERS[0];

  const reviewLabel =
    reviewMode === "matters"
      ? "Sensitive actions"
      : reviewMode === "all"
        ? "Clicks & keys"
        : "Hands-free";

  const phaseLabel =
    phase === "idle"
      ? `Ready · Hey ${assistantName}`
      : phase === "listening"
        ? "Listening"
        : phase === "thinking"
          ? "Processing"
          : phase === "speaking"
            ? "Responding"
            : phase === "review"
              ? "Confirmation required"
              : "Stopped";

  return (
    <div
      data-phase={phase}
      data-theme={theme}
      className="flex min-h-screen flex-col bg-[var(--bg-canvas)] text-[var(--ink-primary)] transition-colors duration-200 md:flex-row"
    >
      {/* Mobile Header */}
      <header className="flex items-center justify-between border-b border-[var(--border-line)] bg-[var(--bg-rail)] px-4 py-3 md:hidden">
        <span className="font-display whitespace-nowrap text-base font-bold tracking-tight text-[var(--ink-primary)]">
          {assistantName} AI
        </span>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleEmergencyStop}
            aria-label="Emergency stop"
            className="inline-flex h-9 items-center gap-1.5 whitespace-nowrap rounded-lg border border-[var(--status-stop)]/40 bg-[var(--status-stop)]/10 px-3 text-xs font-medium text-[var(--status-stop-ink)]"
          >
            <OctagonX className="h-3.5 w-3.5" aria-hidden="true" />
            Stop
          </button>
          <button
            type="button"
            onClick={() => setMobileMenuOpen((v) => !v)}
            aria-label={mobileMenuOpen ? "Close navigation" : "Open navigation"}
            aria-expanded={mobileMenuOpen}
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[var(--border-line)] text-[var(--ink-secondary)]"
          >
            {mobileMenuOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </header>

      {/* Mobile Navigation Drawer */}
      {mobileMenuOpen && (
        <nav
          aria-label="Mobile navigation"
          className="flex flex-col gap-1 border-b border-[var(--border-line)] bg-[var(--bg-rail)] px-3 py-3 md:hidden"
        >
          {NAV_ITEMS.map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              type="button"
              onClick={() => {
                setActiveTab(id);
                setMobileMenuOpen(false);
              }}
              className={`flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium ${
                activeTab === id
                  ? "bg-[var(--bg-surface)] text-[var(--ink-primary)]"
                  : "text-[var(--ink-muted)] hover:text-[var(--ink-primary)]"
              }`}
            >
              <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
              {label}
            </button>
          ))}
          <button
            type="button"
            onClick={() => {
              setFloatingOpen((v) => !v);
              setMobileMenuOpen(false);
            }}
            className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-[var(--ink-muted)] hover:text-[var(--ink-primary)]"
          >
            <PanelBottom className="h-4 w-4 shrink-0" aria-hidden="true" />
            Floating bar
          </button>
          <button
            type="button"
            onClick={() => {
              setActiveTab("settings");
              setMobileMenuOpen(false);
            }}
            className={`flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium ${
              activeTab === "settings"
                ? "bg-[var(--bg-surface)] text-[var(--ink-primary)]"
                : "text-[var(--ink-muted)] hover:text-[var(--ink-primary)]"
            }`}
          >
            <Settings className="h-4 w-4 shrink-0" aria-hidden="true" />
            Settings
          </button>
        </nav>
      )}

      {/* Fixed 240px Desktop Navigation Rail */}
      <aside className="hidden w-[240px] shrink-0 flex-col border-r border-[var(--border-line)] bg-[var(--bg-rail)] px-3 py-5 md:flex md:min-h-screen">
        <div className="px-3 pb-6">
          <span className="font-display whitespace-nowrap text-lg font-bold tracking-tight text-[var(--ink-primary)]">
            {assistantName} AI
          </span>
        </div>

        <nav aria-label="Primary navigation" className="flex flex-col gap-1">
          {NAV_ITEMS.map(({ id, label, icon: Icon }) => {
            const active = activeTab === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => setActiveTab(id)}
                className={`flex items-center gap-3 whitespace-nowrap rounded-lg px-3 py-2.5 text-sm font-medium transition-colors ${
                  active
                    ? "bg-[var(--bg-surface)] text-[var(--ink-primary)]"
                    : "text-[var(--ink-muted)] hover:bg-[var(--bg-subtle)] hover:text-[var(--ink-primary)]"
                }`}
              >
                <Icon
                  className={`h-4 w-4 shrink-0 ${
                    active ? "text-[var(--accent-bright)]" : "text-[var(--ink-muted)]"
                  }`}
                  aria-hidden="true"
                />
                {label}
              </button>
            );
          })}
        </nav>

        <div className="mt-auto flex flex-col gap-1 border-t border-[var(--border-line)] pt-4">
          <button
            type="button"
            onClick={() => setFloatingOpen((v) => !v)}
            aria-pressed={floatingOpen}
            className={`flex items-center gap-3 whitespace-nowrap rounded-lg px-3 py-2.5 text-sm font-medium transition-colors ${
              floatingOpen
                ? "bg-[var(--accent-soft)] text-[var(--accent-bright)]"
                : "text-[var(--ink-muted)] hover:bg-[var(--bg-subtle)] hover:text-[var(--ink-primary)]"
            }`}
          >
            <PanelBottom className="h-4 w-4 shrink-0" aria-hidden="true" />
            Floating bar
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("settings")}
            className={`flex items-center gap-3 whitespace-nowrap rounded-lg px-3 py-2.5 text-sm font-medium transition-colors ${
              activeTab === "settings"
                ? "bg-[var(--bg-surface)] text-[var(--ink-primary)]"
                : "text-[var(--ink-muted)] hover:bg-[var(--bg-subtle)] hover:text-[var(--ink-primary)]"
            }`}
          >
            <Settings
              className={`h-4 w-4 shrink-0 ${
                activeTab === "settings" ? "text-[var(--accent-bright)]" : "text-[var(--ink-muted)]"
              }`}
              aria-hidden="true"
            />
            Settings
          </button>
        </div>
      </aside>

      {/* Main Content Viewport */}
      <main className="flex min-w-0 flex-1 flex-col justify-between px-5 py-7 md:px-10 md:py-9">
        {activeTab === "home" && (
          <div className="mx-auto flex w-full max-w-3xl flex-1 flex-col items-center justify-center gap-7 py-6">
            <div className="flex flex-col items-center text-center">
              <WaveformCanvas phase={phase} theme={theme} />
              <p className="mt-3 text-sm font-medium text-[var(--ink-secondary)]" role="status">
                {phaseLabel}
              </p>
              <p className="mt-1 text-xs text-[var(--ink-muted)]">
                {activeProvider.name} · {model} · Guard: {reviewLabel}
              </p>
            </div>

            <form
              className="flex w-full max-w-2xl items-center gap-2 rounded-2xl border border-[var(--border-strong)] bg-[var(--bg-surface)] p-2 pl-5 transition-colors focus-within:border-[var(--accent-bright)]"
              onSubmit={(e) => {
                e.preventDefault();
                if (!prompt.trim()) return;
                executeCommand(prompt);
                setPrompt("");
              }}
            >
              <label htmlFor="command-input" className="sr-only">
                Command
              </label>
              <input
                id="command-input"
                type="text"
                maxLength={1500}
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                placeholder={`Ask ${assistantName}…`}
                autoComplete="off"
                className="min-w-0 flex-1 bg-transparent text-base text-[var(--ink-primary)] placeholder-[var(--ink-muted)] outline-none"
              />
              <button
                type="button"
                onClick={handleToggleListening}
                aria-label={phase === "listening" ? "Stop listening" : "Start voice capture"}
                className={`inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl transition-colors ${
                  phase === "listening"
                    ? "bg-[var(--accent-bright)] text-[var(--accent-ink)]"
                    : "bg-[var(--bg-elevated)] text-[var(--ink-secondary)] hover:bg-[var(--bg-hover)]"
                }`}
              >
                <Mic className="h-4 w-4" aria-hidden="true" />
              </button>
              <button
                type="submit"
                aria-label="Send command"
                className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[var(--accent)] text-[var(--accent-ink)] transition-colors hover:bg-[var(--accent-bright)]"
              >
                <ArrowUp className="h-4 w-4" aria-hidden="true" />
              </button>
            </form>

            <div className="flex flex-wrap items-center justify-center gap-3 text-xs">
              <button
                type="button"
                onClick={() => setActiveTab("voice")}
                className="whitespace-nowrap rounded-lg border border-[var(--border-line)] bg-[var(--bg-surface)] px-3.5 py-2 font-medium text-[var(--accent-bright)] transition-colors hover:border-[var(--accent)]"
              >
                {wakeEnabled
                  ? `Wake armed · Hey ${assistantName}`
                  : `Configure “Hey ${assistantName}”`}
              </button>
              <button
                type="button"
                onClick={handleEmergencyStop}
                className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg border border-[var(--status-stop)]/35 bg-[var(--status-stop)]/10 px-3.5 py-2 font-medium text-[var(--status-stop-ink)] transition-colors hover:bg-[var(--status-stop)]/20"
              >
                <OctagonX className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                Stop
                <kbd className="ml-1 rounded bg-[var(--bg-rail)] px-1.5 py-0.5 font-mono text-[10px] text-[var(--status-stop-ink)]">
                  Esc
                </kbd>
              </button>
            </div>

            {pendingApproval && (
              <ApprovalReviewCard
                approval={pendingApproval}
                onApprove={handleApprovePending}
                onDeny={handleDenyPending}
                onStop={handleEmergencyStop}
              />
            )}

            {!pendingApproval && (statusMessage || latestReply) && (
              <section
                aria-label="Latest action"
                data-testid="latest-action-card"
                className="w-full max-w-2xl rounded-xl border border-[var(--border-line)] bg-[var(--bg-surface)] px-5 py-4"
              >
                {latestReply && (
                  <p className="text-xs text-[var(--ink-muted)]">
                    Last command · {latestReply.command}
                  </p>
                )}
                <p className="mt-1 text-sm text-[var(--ink-primary)]">
                  {statusMessage || latestReply?.text}
                </p>
                {latestReply?.targetUrl && isSafeHttpsUrl(latestReply.targetUrl) && (
                  <a
                    href={latestReply.targetUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-2.5 inline-flex items-center gap-1.5 text-xs font-medium text-[var(--accent-bright)] hover:underline"
                  >
                    Open validated link
                    <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                  </a>
                )}
              </section>
            )}

            <div className="grid w-full max-w-2xl grid-cols-1 gap-2.5 sm:grid-cols-2">
              {MULTILINGUAL_STARTERS.map((starter) => (
                <button
                  key={starter.command}
                  type="button"
                  onClick={() => executeCommand(starter.command)}
                  className="rounded-xl border border-[var(--border-line)] bg-[var(--bg-surface)] px-4 py-3 text-left transition-colors hover:border-[var(--accent)] hover:bg-[var(--bg-elevated)]"
                >
                  <div className="text-xs text-[var(--ink-muted)]">
                    {starter.lang} · {starter.label}
                  </div>
                  <div className="mt-1 text-sm font-medium text-[var(--ink-primary)]">
                    {starter.command}
                  </div>
                </button>
              ))}
            </div>
          </div>
        )}

        {activeTab === "voice" && (
          <VoiceView
            assistantName={assistantName}
            wakeMode={wakeMode}
            wakeEnabled={wakeEnabled}
            soundEnabled={soundEnabled}
            speakReplies={speakReplies}
            language={language}
            onRename={(next) => {
              setAssistantName(next);
              appendEntry("system", "Assistant renamed", `Now answering to “Hey ${next}”.`, "done");
            }}
            onWakeModeChange={(mode) => {
              setWakeMode(mode);
              appendEntry(
                "system",
                "Wake mode changed",
                mode === "live" ? "Set to AI voice after wake." : "Set to Local commands.",
                "done",
              );
            }}
            onToggleWake={(enable) => {
              setWakeEnabled(enable);
              playChime(soundEnabled, enable ? "on" : "off");
              appendEntry(
                "system",
                enable ? `Wake armed for Hey ${assistantName}` : "Wake listening disabled",
                enable
                  ? "Local microphone wake consent granted for this session."
                  : "Microphone listening turned off.",
                enable ? "done" : "stopped",
              );
            }}
            onSoundChange={setSoundEnabled}
            onSpeakRepliesChange={setSpeakReplies}
            onLanguageChange={setLanguage}
          />
        )}

        {activeTab === "connections" && (
          <ConnectionsView
            providerId={providerId}
            model={model}
            reviewMode={reviewMode}
            attachedFileName={attachedFileName}
            onProviderChange={(next) => {
              setProviderId(next);
              const found = PROVIDERS.find((p) => p.id === next) ?? PROVIDERS[0];
              setModel(found.defaultModel);
              appendEntry("system", "Provider changed", `Active provider set to ${found.name}.`, "done");
            }}
            onModelChange={setModel}
            onReviewModeChange={(mode) => {
              setReviewMode(mode);
              appendEntry("system", "Approval level updated", `Desktop guard set to ${mode}.`, "done");
            }}
            onAttachFile={setAttachedFileName}
          />
        )}

        {activeTab === "activity" && (
          <ActivityView entries={entries} onClear={() => setEntries([])} />
        )}

        {activeTab === "settings" && (
          <SettingsView
            targetOS={targetOS}
            theme={theme}
            onTargetOSChange={setTargetOS}
            onThemeChange={(nextTheme) => {
              setTheme(nextTheme);
              const label = THEMES.find((t) => t.id === nextTheme)?.name ?? nextTheme;
              appendEntry("system", "Theme changed", `Background theme set to ${label}.`, "done");
            }}
          />
        )}

        <footer className="mt-8 flex flex-wrap items-center justify-between gap-2 border-t border-[var(--border-line)] pt-4 text-xs text-[var(--ink-muted)]">
          <span>Akshay AI · English, Hindi, Hinglish</span>
          <span>MIT License · Windows 10/11 & macOS Apple Silicon</span>
        </footer>
      </main>

      <FloatingCommandBar
        open={floatingOpen}
        assistantName={assistantName}
        phase={phase}
        statusMessage={statusMessage || latestReply?.text || ""}
        onSubmit={executeCommand}
        onToggleListening={handleToggleListening}
        onStop={handleEmergencyStop}
        onClose={() => setFloatingOpen(false)}
      />
    </div>
  );
}
