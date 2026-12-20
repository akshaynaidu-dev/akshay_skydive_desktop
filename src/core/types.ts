export type NavTab = "home" | "voice" | "connections" | "activity" | "settings";

export type ReviewMode = "matters" | "all" | "never";

export type WakeMode = "local" | "live";

export type AssistantPhase = "idle" | "listening" | "thinking" | "speaking" | "review" | "stopped";

export type ProviderId = "gemini" | "openai" | "openrouter" | "deepseek" | "ollama";

export type TargetOS = "win32" | "darwin";

export type ThemeId = "obsidian" | "midnight" | "charcoal" | "light";

export interface ThemeOption {
  id: ThemeId;
  name: string;
  description: string;
  canvasSwatch: string;
  surfaceSwatch: string;
  accentSwatch: string;
  isDark: boolean;
}

export const THEMES: ThemeOption[] = [
  {
    id: "obsidian",
    name: "Obsidian Dark",
    description: "Deep obsidian canvas with Electric Cyan accents.",
    canvasSwatch: "#080C14",
    surfaceSwatch: "#101726",
    accentSwatch: "#06B6D4",
    isDark: true,
  },
  {
    id: "midnight",
    name: "Midnight Slate",
    description: "Cool indigo-navy workspace with crisp Sky accents.",
    canvasSwatch: "#0B1120",
    surfaceSwatch: "#131C31",
    accentSwatch: "#38BDF8",
    isDark: true,
  },
  {
    id: "charcoal",
    name: "Charcoal Ember",
    description: "Warm neutral dark graphite with Amber highlights.",
    canvasSwatch: "#121215",
    surfaceSwatch: "#1B1B20",
    accentSwatch: "#F59E0B",
    isDark: true,
  },
  {
    id: "light",
    name: "Clean Daylight",
    description: "Bright paper-slate surface with high-contrast ink.",
    canvasSwatch: "#F8FAFC",
    surfaceSwatch: "#FFFFFF",
    accentSwatch: "#0891B2",
    isDark: false,
  },
];

export type ActivityCategory = "command" | "approval" | "system" | "stopped";

export interface ActivityEntry {
  id: string;
  timestamp: string;
  category: ActivityCategory;
  title: string;
  detail: string;
  status: "done" | "pending" | "denied" | "stopped";
}

export interface PendingApproval {
  id: string;
  command: string;
  actionSummary: string;
  riskReason: string;
  matchedRule: string;
  targetUrl?: string;
}

export interface ProviderOption {
  id: ProviderId;
  name: string;
  vendor: string;
  defaultModel: string;
  models: string[];
  supportsLiveVoice: boolean;
  keyHint: string;
}

export const PROVIDERS: ProviderOption[] = [
  {
    id: "gemini",
    name: "Google Gemini",
    vendor: "Google",
    defaultModel: "gemini-2.5-flash",
    models: ["gemini-2.5-flash", "gemini-2.5-pro", "gemini-2.0-flash-live"],
    supportsLiveVoice: true,
    keyHint: "AIza… (stored encrypted via OS safeStorage on desktop)",
  },
  {
    id: "openai",
    name: "OpenAI",
    vendor: "OpenAI",
    defaultModel: "gpt-4.1-mini",
    models: ["gpt-4.1-mini", "gpt-4o-realtime-preview", "gpt-4.1"],
    supportsLiveVoice: true,
    keyHint: "sk-… (stored encrypted via OS safeStorage on desktop)",
  },
  {
    id: "openrouter",
    name: "OpenRouter",
    vendor: "OpenRouter",
    defaultModel: "google/gemini-2.5-flash",
    models: ["google/gemini-2.5-flash", "anthropic/claude-3.7-sonnet", "openai/gpt-4.1-mini"],
    supportsLiveVoice: false,
    keyHint: "sk-or-… (routes across multi-vendor models)",
  },
  {
    id: "deepseek",
    name: "DeepSeek",
    vendor: "DeepSeek",
    defaultModel: "deepseek-chat",
    models: ["deepseek-chat", "deepseek-reasoner"],
    supportsLiveVoice: false,
    keyHint: "sk-… (OpenAI-compatible endpoint)",
  },
  {
    id: "ollama",
    name: "Ollama (Local)",
    vendor: "Local Server",
    defaultModel: "qwen2.5-vl:7b",
    models: ["qwen2.5-vl:7b", "llama3.2-vision:11b", "minicpm-v"],
    supportsLiveVoice: false,
    keyHint: "No API key needed for local loopback server",
  },
];

export const MULTILINGUAL_STARTERS: { label: string; lang: string; command: string }[] = [
  {
    label: "Search lo-fi music on YouTube",
    lang: "Hinglish",
    command: "YouTube par lo-fi music search karo",
  },
  {
    label: "Open calculator",
    lang: "Hindi",
    command: "कैलकुलेटर खोलो",
  },
  {
    label: "Scroll down active window",
    lang: "Hinglish",
    command: "neeche scroll karo",
  },
  {
    label: "Send report email (triggers Guard)",
    lang: "English",
    command: "Send quarterly report email to the team",
  },
];

export const AUDIT_FIXES = [
  {
    id: "01",
    title: "Unified Akshay AI identity",
    scope: "package.json · name.js · updates.js · syam.html",
    summary:
      "Removed fragmented dual-brand patches and unified wake defaults (Hey Akshay), appId (app.akshayai.desktop), and AkshayAI-* release artifact names while preserving MIT notices.",
  },
  {
    id: "02",
    title: "Safe-by-default approval posture",
    scope: "app/main.js",
    summary:
      "Changed startup reviewMode default from silent hands-free (never) to Sensitive actions (matters), so uploads, sends, deletions, and purchases require confirmation unless explicitly opted out.",
  },
  {
    id: "03",
    title: "Cross-platform browser and macOS speech",
    scope: "app/syam.js",
    summary:
      "Replaced Windows-only chrome.exe lookup with validated https: launching across Chrome, Edge, and OS default browsers, plus macOS /usr/bin/say TTS support.",
  },
  {
    id: "04",
    title: "Window isolation and subprocess hygiene",
    scope: "app/wake.ps1 · app/syam.js · app/main.js · app/controls/review.js",
    summary:
      "Passed wake phrases via UTF-8 stdin JSON instead of CLI arguments, deterministically closed readline interfaces on teardown, and enforced sandbox, contextIsolation, and nodeIntegration: false on every BrowserWindow.",
  },
  {
    id: "05",
    title: "Deep Obsidian and Electric Cyan theme",
    scope: "app/brand.css · app/tokens.css · app/syam.css",
    summary:
      "Replaced the legacy green override theme with unified Obsidian Dark (#080C14) surfaces, hairline borders, and Electric Cyan (#06B6D4) interactive accents.",
  },
  {
    id: "06",
    title: "CI workflows and Android blueprint",
    scope: ".github/workflows/ci.yml · release.yml · docs/ANDROID_ARCHITECTURE.md",
    summary:
      "Added automated PR test workflow, updated Windows/macOS Apple Silicon release workflows for AkshayAI-* binaries, fixed null-safety in syam-commands.js, and documented the Phase 2 Android companion architecture.",
  },
];

export const ANDROID_MILESTONES = [
  {
    step: "01",
    title: "Voice & Wake Engine",
    module: ":service-voice",
    detail:
      "Foreground AudioRecord with on-device wake detection for Hey Akshay, SpeechRecognizer local commands, and bidirectional Gemini Live WebSocket PCM streaming.",
  },
  {
    step: "02",
    title: "Screen Context & Automation",
    module: ":service-screen",
    detail:
      "AccessibilityService semantic node inspection first, falling back to session-scoped MediaProjection snapshots with pixel verification before gesture dispatch.",
  },
  {
    step: "03",
    title: "Action Guard & Emergency Stop",
    module: ":service-overlay",
    detail:
      "TYPE_APPLICATION_OVERLAY floating pill with persistent Stop button, Approval Review bottom-sheet for sensitive actions, and Keystore-backed EncryptedSharedPreferences.",
  },
  {
    step: "04",
    title: "Shared Multilingual Grammar",
    module: ":core-grammar",
    detail:
      "Exact command parity for English, Hindi, and Hinglish intents with strict https: URL validation and matching unit test fixtures.",
  },
];
