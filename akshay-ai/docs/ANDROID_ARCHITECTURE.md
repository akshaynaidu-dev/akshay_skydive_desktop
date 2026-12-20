# Akshay AI — Android Companion Architecture Plan (Phase 2)

This document defines the architecture for the follow-up native Android companion app (**Kotlin + Jetpack Compose**) designed to share Akshay AI's multilingual command grammar, safety posture (`reviewMode = "matters"`), and multi-provider AI bridge.

---

## 1. Module Structure

| Module | Responsibility |
| :--- | :--- |
| `:app` | Jetpack Compose UI (Deep Obsidian `#080C14` + Electric Cyan `#06B6D4`), Navigation, Onboarding & Permissions checklist |
| `:core-grammar` | Shared English / Hindi / Hinglish wake phrase stripping, intent classification, sensitivity rules, and URL safety validator |
| `:core-providers` | Unified adapter layer for **Gemini Live & Text**, **OpenAI Realtime & Responses**, **OpenRouter**, and custom OpenAI-compatible servers |
| `:core-security` | `EncryptedSharedPreferences` / Android Keystore API key vault, child-intent env isolation, and strict `https:` URL validation |
| `:service-voice` | Foreground `AudioRecord` + on-device wake detection / `SpeechRecognizer` + Gemini Live WebSocket streaming |
| `:service-screen` | `AccessibilityService` node-tree inspection + `MediaProjection` frame capture with explicit foreground notification |
| `:service-overlay` | `TYPE_APPLICATION_OVERLAY` floating command pill with persistent **Emergency Stop** button & Approval Review bottom-sheet |

---

## 2. Core Flows & Safety Guarantees

1. **Voice & Wake Engine (`:service-voice`)**
   - Default wake phrase: `"Hey Akshay"` (configurable, normalized lowercase with alias matching).
   - Supports **Local Commands** (zero-cost system intents: open apps, scroll, back, home, YouTube/Google search) and **AI Voice** (Gemini Live WebSocket bidirectional PCM audio).
   - Explicit runtime microphone consent (`RECORD_AUDIO`) and visible foreground notification whenever listening.

2. **Screen Context & Automation (`:service-screen`)**
   - Uses `AccessibilityService` semantic node tree first (lower latency and more reliable than raw OCR).
   - Falls back to `MediaProjection` JPEG snapshot only when visual layout verification is required and user consent is granted for the active session.
   - Re-verifies target node bounds / region hash before dispatching `dispatchGesture()` or `ACTION_SET_TEXT` to prevent misdirected taps after screen transitions.

3. **Action Guard & Emergency Stop (`:service-overlay`)**
   - Default approval posture is `"matters"` (confirm sends, uploads, payments, deletions, app installs, and system setting mutations).
   - Renders a non-blocking **Approval Review Card** above the active app with exact action summary, matched risk rule, **Approve**, **Deny**, and **Stop**.
   - Emergency Stop pill and hardware Back/Cancel chord immediately increment the session epoch, cancel coroutine jobs, abort active HTTP/WebSocket streams, and stop gesture dispatch.

4. **Shared Multilingual Command Contract (`:core-grammar`)**
   - Keeps exact parity with desktop `app/syam-commands.js` / `src/core/intentEngine.ts`:
     - English: `"open YouTube"`, `"search Lo-fi music on YouTube"`, `"scroll down"`, `"stop"`
     - Hindi: `"यूट्यूब खोलो"`, `"नीचे स्क्रॉल करो"`, `"रुको"`
     - Hinglish: `"YouTube par lo-fi music search karo"`, `"neeche scroll karo"`, `"Settings kholo"`
   - Strict `https:` URL validation (no embedded credentials, length <= 2048) before launching browser `Intent.ACTION_VIEW`.

5. **Credential Storage (`:core-security`)**
   - API keys are encrypted via Android Keystore-backed `EncryptedSharedPreferences` (`AES256-GCM`) and never logged, exported in backups (`android:allowBackup="false"`), or attached to outbound third-party intents.

---

## 3. Recommended Delivery Milestones

1. **M1 — Shared Grammar & Provider Parity**: Port and verify `:core-grammar` unit tests (matching desktop English/Hindi/Hinglish cases) and `:core-security` Keystore vault.
2. **M2 — Floating Pill & Emergency Stop Overlay**: Implement Compose overlay pill (`TYPE_APPLICATION_OVERLAY`) and Approval Review bottom-sheet.
3. **M3 — Accessibility & MediaProjection Loop**: Add bounded node inspection, pixel-region verification, and foreground consent notifications.
4. **M4 — Gemini Live Audio Streaming**: Integrate bidirectional PCM WebSocket streaming with interruption handling and TTS fallback.
