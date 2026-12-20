# Akshay AI — Desktop Assistant & Android Architecture Plan

Akshay AI transforms the open-source `syam_skydive` Electron voice assistant into a fully audited, security-hardened, and visually redesigned desktop AI assistant ("Hey Akshay") for Windows 10/11 and macOS Apple Silicon, delivered with automated tests, cross-platform GitHub Actions build workflows, and a structured follow-up architecture for the Android companion app.

## User Review & Critical Decisions

> [!IMPORTANT]
> **Confirmed Choices from Clarification & Environment Scope**
> This workspace runs in a Linux environment without local Windows or macOS hardware or pre-configured GitHub push credentials. Per your confirmed choices, we will deliver the complete audited Electron codebase and cross-platform GitHub Actions release workflows first, followed by a detailed Android architecture plan—without fabricating platform-specific binary test runs or claiming an unverified GitHub push.

- **Confirmed Deliverable Structure**: Complete audited and rebuilt Electron desktop codebase in the workspace (`akshay-ai`), paired with Windows 10/11 (NSIS installer + portable zip) and macOS Apple Silicon (`arm64` DMG + zip) GitHub Actions build workflows.
- **Confirmed Android Sequencing**: Complete, verify, and package the desktop application first; include a comprehensive **Android Companion Architecture Plan** (shared core contracts, voice/accessibility service design, and Gemini/multi-provider bridge) ready for the next phase.
- **Confirmed Visual Direction**: **Deep Obsidian Dark** canvas with **Electric Cyan** accents, single-elevation hairline surfaces, and clean typographic hierarchy.
- **Confirmed Attribution & Licensing**: Maintain original **MIT License** notices for both `Syam` (Syam916) and `Saad Kamal and Opensky contributors`, adding `Akshay` as maintainer for modifications without claiming original authorship.

---

## 1. Overview & Phase 1 Audit Findings

### What Akshay AI Does
Akshay AI is a hands-free and keyboard-driven desktop voice assistant supporting **English, Hindi, and Hinglish**. It understands the active screen, drives mouse/keyboard automation with visual target verification, launches applications and browser searches, manages windows, and connects to **Google Gemini (Live & text), OpenAI (Realtime & Responses), OpenRouter**, and compatible local servers (such as Ollama), alongside a compact floating command bar and an Emergency Stop control.

### Target Audience & Key Value
Built for power users and multilingual desktop workflows on Windows 10/11 and macOS Apple Silicon who want fast voice/text screen automation without sacrificing transparency, credential security, or explicit approval over sensitive actions.

### Phase 1 Code Audit & Bug Report (Upstream `Syam916/syam_skydive`)
Inspecting the full upstream repository (main process, preloads, renderer surfaces, automation controls, speech scripts, updater, packager, and 482 automated tests) surfaced these concrete defects and hardening gaps to resolve in execution:

1. **Fragmented Dual-Identity Branding & Runtime String Patching**:
   - The upstream app mixes "Syam" and "Opensky" across manifests, IPC channels, update asset prefixes, Linux binary names, i18n strings, and dialog titles, relying on a brittle runtime `.replaceAll("Opensky", "Syam")` wrapper.
   - *Fix*: Cleanly unify all user-facing identity, wake-word defaults (`"Hey Akshay"`), IPC channels, userData storage filenames, app IDs (`app.akshayai.desktop`), and release artifact names (`AkshayAI-*`), while preserving MIT license headers and third-party notices.
2. **Unsafe Default Approval Posture**:
   - Startup initialization silently forces `"never"` (hands-free auto-execute) for `reviewMode` on desktop sessions, bypassing confirmation on sensitive actions (uploads, sends, purchases, deletions).
   - *Fix*: Default `reviewMode` to `"matters"` (confirm sensitive actions) while preserving explicit user opt-in to hands-free mode with visible status indicators and an always-reachable Emergency Stop (`Esc` / Stop button).
3. **Browser Launching & Cross-Platform Fallbacks**:
   - Built-in web search/launch paths hardcode Windows `chrome.exe` lookup and throw on macOS or when Chrome is absent.
   - *Fix*: Support cross-platform browser launch (validated Chrome/Edge paths on Windows, macOS default browser via safe `open`/validated `https:` `shell.openExternal`) and enable macOS voice/TTS capabilities cleanly instead of hiding voice controls on non-Windows platforms.
4. **Electron Window Isolation, Subprocess & Listener Hygiene**:
   - Main dashboard and pulse windows need uniform strict Electron hardening (`sandbox: true`, `contextIsolation: true`, `nodeIntegration: false`, `will-navigate` cancellation, and `setWindowOpenHandler` denial) across *every* `BrowserWindow` including review panels and setup helpers.
   - PowerShell wake-word, dictation, and TTS subprocesses currently pass user-editable strings (like assistant name or spoken replies) via CLI flags and create `readline` interfaces on stdout that are not explicitly closed on teardown.
   - *Fix*: Pass dynamic text safely via stdin or strict validation/encoding, close `readline` interfaces and child processes deterministically on stop/quit, and enforce strict sender/frame checks on all IPC handlers.
5. **Visual Theme Override & Layout Consistency**:
   - Upstream overrides design tokens with an ad-hoc green "Doomsday" theme (`#0a100c` / `#7ccf5b`), inconsistent border radii, and mixed dialog styles across the dashboard, floating bar, setup wizard, and review prompt.
   - *Fix*: Replace with a unified Deep Obsidian & Electric Cyan design system across all windows.
6. **Test Suite & Packaging Readiness**:
   - Upstream tests include hardcoded benchmark checks and brand-coupled assertions (`"Syam"`, `"Hey Syam"`), plus updater manifest checks tied to `Syam916/syam_skydive` and `Syam-*` artifacts.
   - *Fix*: Install all dependencies cleanly, update test expectations to match Akshay AI without deleting test coverage, ensure `npm test` passes end-to-end, and update `electron-builder` + GitHub Actions CI + package verification scripts for `akshay-ai`.

---

## 2. User Experience & Visual Design

### Key User Flows
1. **First-Run Onboarding & Permissions**: On launch, users greet **Akshay AI** in a clean Deep Obsidian setup flow covering microphone/screen permissions (with OS-specific guidance for Windows Privacy Settings and macOS Accessibility/Screen Recording), AI provider connection (Gemini, OpenAI, OpenRouter, or Local commands), and a quick interactive command test.
2. **Primary Desktop Dashboard**: A structured workspace with a fixed `240px` left navigation rail (**Home**, **Voice**, **Connections**, **Activity**, plus bottom triggers for **Floating Bar** and **Settings**) and a crisp main viewport:
   - **Home**: Centered voice-reactive waveform canvas, live transcript/input bar (`Ask Akshay…`), quick multilingual command starters (English/Hindi/Hinglish), and latest action summary.
   - **Voice**: Wake-word mode selector (`Local commands` vs `AI voice`), microphone/wake consent confirmation, custom wake-word naming, chime sound toggle, and spoken-reply controls.
   - **Connections**: Active AI provider & model selector, OS-encrypted API key management, custom OpenAI-compatible server test, desktop automation approval level (`Sensitive actions`, `Clicks & keys`, `Never`), and attached task file selector.
   - **Activity**: Chronological, filterable session log with tabular timestamps and clear/reset controls.
3. **Floating Command Bar & Overlay**: Compact, draggable obsidian command pill (`Ask Akshay…`) that expands smoothly (`<= 200ms`) during voice capture, live streaming replies, or error notices, paired with screen target markers and a non-blocking **Approval Review Card** before sensitive actions.
4. **Emergency Stop**: Pressing `Esc` globally or clicking the high-contrast **Stop** button immediately aborts active AI streams, input automation, wake/dictation subprocesses, and resets visual overlays.

### Visual Identity & Theme
- **Aesthetic Direction**: Refined obsidian command console—crisp dark geometry, calm technical precision, zero decorative clutter.
- **Color Palette (60-30-10 Distribution)**:
  - *60% Dominant Neutral Canvas*: Deep Obsidian (`#080C14`) primary window background and `#05080F` navigation rail.
  - *30% Structural Surfaces*: Elevated Obsidian Slate (`#101726` / `#161F33`) with `1px` subtle hairline borders (`rgba(255, 255, 255, 0.08)`), high-legibility `#F1F5F9` primary text, and `#94A3B8` secondary text.
  - *10% Accent Budget*: Electric Cyan (`#06B6D4` primary action, `#22D3EE` active focus/hover, subtle cyan ring on active voice wave), paired with semantic status colors strictly accompanied by text labels: Nominal Emerald (`#10B981`), Caution Amber (`#F59E0B`), Stop/Alert Crimson (`#EF4444`).
- **Typography & Hierarchy**:
  - *Display & Navigation*: `Plus Jakarta Sans` (SemiBold 600 / Bold 700, `text-wrap: balance`, subtle optical tracking on dark surfaces).
  - *Body & Controls*: `DM Sans` (Regular 400 / Medium 500, 14px–15px).
  - *Data, Shortcuts & Timestamps*: `JetBrains Mono` with `font-variant-numeric: tabular-nums` for aligned log times, keycaps (`Esc`, `Ctrl+Shift+Enter`), and progress percentages.
- **Anti-Slop & Restraint Rules**: Single-elevation surfaces (no nested card sandwiches), no static pill badges on metadata (use clean `·` separators), no thick left accent bars, no fake latency/score telemetry tickers, and single-line `whitespace-nowrap` controls.
- **Interactive Motion**: GPU-composited `transform` and `opacity` transitions settling in `160ms–200ms` (`cubic-bezier(0.16, 1, 0.3, 1)`), respecting `prefers-reduced-motion`.

---

## 3. Key Product Decisions & Trade-Offs

- **Electron Source Integrity vs. Web Rewrite**:
  - *Chosen Approach*: Preserve and modernize the real Electron multi-process architecture (`main`, `preload`, `renderer`, native `koffi`/OS automation, PowerShell/AppleScript/Wayland drivers, and `electron-builder`) in the workspace.
  - *Why*: Meets the strict requirement to work directly on the original desktop source code without replacing it with a web-only chatbot.
- **Safe-by-Default Approvals (`matters`)**:
  - *Chosen Approach*: Default `reviewMode` to `"matters"` (confirming sends, uploads, payments, deletions, and terminal/system commands) while allowing users to switch to `"all"` or `"never"` (hands-free) in Connections.
  - *Why*: Protects users from unintended desktop automation side effects out of the box while keeping full hands-free capability one toggle away.
- **Cross-Platform Voice & Browser Resilience**:
  - *Chosen Approach*: Retain Windows `System.Speech` local wake-word/TTS while adding safe stdin/JSON parameter passing and clean macOS Apple Silicon voice/speech (`say` + Whisper/Live API) and browser-launch fallbacks.
  - *Why*: Eliminates Windows-only dead ends on macOS while keeping local zero-cost Windows wake-word intact.
- **Android Sequencing**:
  - *Chosen Approach*: Deliver and verify the complete Electron desktop codebase and CI packaging first, accompanied by an explicit `docs/ANDROID_ARCHITECTURE.md` blueprint for Phase 2 mobile development.
  - *Why*: Aligns with your confirmed priority ("desktop first") and avoids splitting focus or shipping untested mobile stubs.

---

## 4. Technical Architecture & Data Strategy

### System Architecture Diagram
```
┌───────────────────────────────────────────────────────────────────────────┐
│                         Renderer Windows (Sandboxed)                      │
│  ┌──────────────────┐  ┌─────────────────┐  ┌────────────┐ ┌───────────┐  │
│  │ Main Dashboard   │  │ Floating Bar &  │  │ Setup &    │ │ Approval  │  │
│  │ (Obsidian/Cyan)  │  │ Quick Settings  │  │ Onboarding │ │ Review    │  │
│  └────────┬─────────┘  └────────┬────────┘  └─────┬──────┘ └─────┬─────┘  │
└───────────┼─────────────────────┼─────────────────┼──────────────┼────────┘
            │ contextBridge       │ contextBridge   │ contextBridge│ contextBridge
┌───────────▼─────────────────────▼─────────────────▼──────────────▼────────┐
│                     Electron Main Process (Validated IPC)                 │
│  ┌────────────────────┐  ┌─────────────────────┐  ┌────────────────────┐  │
│  │ Session & Emergency│  │ AI Provider Router  │  │ Guard & Approval   │  │
│  │ Stop Coordinator   │  │ (Gemini / OpenAI /  │  │ Engine (Region     │  │
│  │ (Esc / AbortCtrl)  │  │  OpenRouter / Local)│  │ Diff & Sensitivity)│  │
│  └─────────┬──────────┘  └──────────┬──────────┘  └─────────┬──────────┘  │
│            │                        │                       │             │
│  ┌─────────▼──────────┐  ┌──────────▼──────────┐  ┌─────────▼──────────┐  │
│  │ Speech & Wake      │  │ OS-Encrypted Vault  │  │ Native Desktop     │  │
│  │ (Win Speech / Mac  │  │ (safeStorage + Prefs│  │ Drivers (koffi,    │  │
│  │  TTS / Whisper)    │  │  + Env Isolation)   │  │  Win/Mac/Linux)    │  │
│  └────────────────────┘  └─────────────────────┘  └────────────────────┘  │
└───────────────────────────────────────────────────────────────────────────┘
                                      │
           ┌──────────────────────────┼──────────────────────────┐
           ▼                          ▼                          ▼
  ┌─────────────────┐      ┌─────────────────────┐    ┌─────────────────────┐
  │ GitHub Actions  │      │ Windows 10/11 &     │    │ Next Phase: Android │
  │ CI & Release    │      │ macOS arm64 Builds  │    │ Architecture Plan   │
  │ (akshay-ai)     │      │ (NSIS / Zip / DMG)  │    │ (Accessibility+Voice│
  └─────────────────┘      └─────────────────────┘    └─────────────────────┘
```

### Data Model & Security Safeguards
- **Credential & Environment Isolation**: API keys for Gemini, OpenAI, OpenRouter, DeepSeek, Vercel Gateway, and custom endpoints are encrypted via Electron `safeStorage` (never stored in plaintext or exposed to renderer frames) and stripped from child process environments (`takeProviderEnvironment`) so launched browsers or apps never inherit secrets.
- **Validated IPC & Window Hardening**: Every `BrowserWindow` enforces `sandbox: true`, `contextIsolation: true`, `nodeIntegration: false`, strict CSP headers, blocked navigation (`will-navigate`), denied popups (`setWindowOpenHandler`), and sender/mainFrame validation on every IPC handler.
- **Safe Command & URL Handling**: External links require strict `https:` validation with no embedded credentials; subprocess invocations use `execFile`/`spawn` with argument arrays (`shell: false`) and sanitized inputs; user-editable wake names and replies are never interpolated into shell or PowerShell command strings.
- **Emergency Stop & Guard Verification**: Global `Esc` and UI Stop buttons increment the session epoch, abort active `AbortController` signals, terminate speech/dictation children, and cancel pending pointer/keyboard actions. Before clicking or typing, the Guard re-captures and verifies target region pixels so screen shifts cannot misdirect input.

### Cross-Platform Packaging & CI Strategy
- **Windows 10/11**: `electron-builder` targets NSIS installer (`AkshayAI-${version}-win-${arch}-Setup.exe`) and portable zip (`AkshayAI-${version}-win-${arch}.zip`) with unpacked PowerShell speech helpers and `appId: "app.akshayai.desktop"`.
- **macOS Apple Silicon**: `electron-builder` targets `arm64` DMG and zip with hardened runtime, microphone/accessibility entitlements, ad-hoc signing support in CI, and native `koffi-darwin-arm64` verification.
- **GitHub Actions**: Automated CI test workflow (`npm test`, dependency/lockfile audit, packaging verification) on pull requests/pushes, plus release workflow building Windows & macOS artifacts for `akshay-ai`.

### Next Target: Android Companion Architecture (`docs/ANDROID_ARCHITECTURE.md`)
- Defines the follow-up native Android (Kotlin + Jetpack Compose) / shared-protocol roadmap:
  1. **Voice & Wake Engine**: Android `AudioRecord` + on-device wake detection / SpeechRecognizer + Gemini Live WebSocket streaming.
  2. **Screen Context & Automation**: Android `AccessibilityService` node tree inspection + `MediaProjection` screen capture (with explicit foreground notification and user consent).
  3. **Action Guard & Emergency Stop**: Floating system overlay (`TYPE_APPLICATION_OVERLAY`) with persistent Stop pill, confirmation bottom-sheet for sensitive actions (messages, payments, installs), and `EncryptedSharedPreferences` / Android Keystore for API key storage.
  4. **Shared Command Grammar**: Reusing Akshay AI's multilingual English/Hindi/Hinglish intent parser and provider adapter contracts.
