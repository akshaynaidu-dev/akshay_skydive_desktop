<div align="center">
<img src="assets/icon.svg" width="96" alt="Akshay AI logo" />

# Akshay AI

**Control your desktop with your voice.** Ask Akshay to open an app, search the web, type a note, or scroll through a page while staying in control. Works in **English, Hindi, and Hinglish**.

</div>

## Overview

Akshay AI is an audited, security-hardened, and visually redesigned fork of the open-source `syam_skydive` Electron voice assistant for **Windows 10/11** and **macOS Apple Silicon** (`arm64`). It features a unified **Deep Obsidian Dark & Electric Cyan** interface, a safe-by-default **Approval Guard** (`matters`), cross-platform browser and speech fallbacks, and an always-reachable **Emergency Stop** (`Esc`).

## Highlights

- **Hands-free wake word ("Hey Akshay")**: Local Windows `System.Speech` recognition using safe UTF-8 stdin wake phrases, plus AI voice streaming via **Google Gemini (Live & text)**, **OpenAI (Realtime & Responses)**, **OpenRouter**, **DeepSeek**, and local **Ollama** servers.
- **Multilingual workflows**: English, Hindi, and Hinglish commands including *"YouTube par lo-fi music search karo"*, *"कैलकुलेटर खोलो"*, *"neeche scroll karo"*, and *"ruko"*.
- **Safe-by-default approvals**: Defaults to **`matters`** mode so outbound messages, uploads, payments, deletions, and terminal commands ask for confirmation first. Opt into `all` (clicks & keys) or `never` (hands-free) anytime in **Connections → Approvals**.
- **Cross-platform browser & speech**: Validates standard Chrome and Edge paths on Windows with default-browser fallback, uses safe `https:` links via `shell.openExternal` on macOS/Linux, and supports macOS `/usr/bin/say` spoken replies.
- **Floating command bar & Emergency Stop**: Draggable compact command bar paired with an instant **`Esc`** / **Stop** kill switch that cancels active streams, speech subprocesses, and pending input.
- **Phase 2 Android roadmap**: See [`docs/ANDROID_ARCHITECTURE.md`](docs/ANDROID_ARCHITECTURE.md) for the planned Kotlin + Jetpack Compose companion app sharing Akshay AI's command grammar.

## Getting Started (Development)

Requirements: Node.js `>= 22.13.0`.

```bash
npm ci
npm test
npm start
```

### Build & Release Workflows

Cross-platform artifacts are built via GitHub Actions (`.github/workflows/release.yml`):

| Platform | Artifact | Notes |
| :--- | :--- | :--- |
| **Windows 10/11 (x64)** | `AkshayAI-*-win-x64-Setup.exe` | NSIS installer |
| **Windows (portable)** | `AkshayAI-*-win-x64.zip` | Unzip and run without install |
| **macOS (Apple Silicon)** | `AkshayAI-*-mac-arm64.dmg` | Ad-hoc signed `arm64` disk image |
| **macOS (update zip)** | `AkshayAI-*-mac-arm64.zip` | Used by auto-updater |

> **Before tagging a release:** Update `build.publish.owner` / `build.publish.repo` in `package.json` to match your GitHub username and repository name.

**First launch note:** Unnotarized macOS builds and unsigned Windows builds require OS approval and permissions for Microphone, Screen Recording, and Accessibility (macOS).

## Attribution & License

Released under the **MIT License** (see [`LICENSE`](LICENSE)). Original copyright notices are preserved for:

- **Syam** (`Syam916/syam_skydive`)
- **Saad Kamal and Opensky contributors**

Modifications and hardening maintained by **Akshay** (`Akshay AI`).
