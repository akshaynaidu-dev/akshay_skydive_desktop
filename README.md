# Akshay AI

**Multilingual desktop voice assistant in English, Hindi, and Hinglish.**

Akshay AI transforms the open-source `syam_skydive` Electron voice assistant into an audited, security-hardened, and redesigned desktop assistant (**"Hey Akshay"**) for **Windows 10/11** and **macOS Apple Silicon**, paired with an interactive web preview console and a Phase 2 Android companion architecture blueprint.

## What's Inside

| Path | Description |
| :--- | :--- |
| `src/` | Interactive **Akshay AI** desktop console web preview (Deep Obsidian Dark `#080C14` & Electric Cyan `#06B6D4`), with reactive waveform, multilingual command starters, Approval Review Card, Floating Command Bar, and `node:test` unit suite (`src/core/intentEngine.test.ts`). |
| `akshay-ai/` | Complete audited and hardened **Electron desktop codebase** (`appId: app.akshayai.desktop`), cross-platform browser/TTS fixes, `reviewMode: "matters"` safe defaults, Deep Obsidian theme tokens, unit tests, and `electron-builder` packaging config. |
| `akshay-ai/.github/workflows/` | Automated GitHub Actions **CI** (`ci.yml`) and **Release** (`release.yml`) workflows for Windows (`Setup.exe` + portable zip) and macOS Apple Silicon (`arm64` DMG + zip). |
| `akshay-ai/docs/ANDROID_ARCHITECTURE.md` | Phase 2 **Android Companion Architecture Plan** (Kotlin + Jetpack Compose, shared multilingual command grammar, `AccessibilityService`, `MediaProjection`, overlay Stop button, Keystore vault). |

## Key Features & Safeguards

- **Multilingual Commands**: Supports English, Hindi, and Hinglish wake/command phrases (`"Hey Akshay"`, `"YouTube par lo-fi music search karo"`, `"कैलकुलेटर खोलो"`, `"neeche scroll karo"`, `"ruko"`).
- **Safe-by-Default Approval Guard**: Defaults to `matters` mode—pausing for confirmation before sends, uploads, payments, deletions, or system commands. Users can switch to `all` or `never` (hands-free) in Connections.
- **Emergency Stop**: Pressing **`Esc`** globally or clicking **Stop** aborts active streams, listening, and queued automation immediately.
- **Hardened Electron & Subprocess Hygiene**: Enforces `sandbox: true`, `contextIsolation: true`, `nodeIntegration: false`, blocked navigation/popups on every window, UTF-8 stdin wake-phrase passing (`wake.ps1`), deterministic `readline` cleanup, and credential-free `https:` URL validation.
- **Credential Isolation**: API keys are encrypted via OS `safeStorage` in the desktop app and stripped from child process environments. Never stored in browser `localStorage`.

## Quick Start

### Run the Web Preview Console (Root)

```bash
npm install
npm run dev
npm run lint
npm run build
npx --yes tsx --test src/core/intentEngine.test.ts
```

### Work with the Electron Desktop App (`akshay-ai/`)

```bash
cd akshay-ai
npm ci
npm test
npm start
```

> **Note on packaging:** Windows installers (`AkshayAI-*-win-x64-Setup.exe`) and macOS Apple Silicon disk images (`AkshayAI-*-mac-arm64.dmg`) are built automatically via GitHub Actions on tag push (`v*`) or manual workflow dispatch (`akshay-ai/.github/workflows/release.yml`).

## GitHub Repository Metadata Suggestions

- **Repository name**: `akshay-ai`
- **About / Description**: `Multilingual desktop voice assistant ("Hey Akshay") for Windows & macOS in English, Hindi, and Hinglish — audited Electron codebase, approval guard, CI workflows, and Android roadmap.`
- **Topics**: `electron`, `voice-assistant`, `ai-assistant`, `gemini`, `hindi`, `hinglish`, `windows`, `macos`, `typescript`, `react`

## License & Attribution

MIT License — see [`akshay-ai/LICENSE`](akshay-ai/LICENSE). Preserves original copyright notices for **Syam** (`Syam916`) and **Saad Kamal and Opensky contributors**, with **Akshay** listed as maintainer for Akshay AI modifications.
