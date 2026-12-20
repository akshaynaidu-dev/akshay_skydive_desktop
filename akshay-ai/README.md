<div align="center">
<img src="assets/icon.svg" width="96" alt="Akshay AI logo" />

# Akshay AI

**Control your desktop with your voice.** Ask Akshay to open an app, search the web, type a note, or scroll through a page while staying in control. Works in **English, Hindi, and Hinglish**.

[![Download for Windows](https://img.shields.io/badge/Download-Windows%2010%2F11-06B6D4?style=for-the-badge&logo=windows&logoColor=white)](https://github.com/Akshaynaidu-dev/akshay_skydive_desktop/releases/latest/download/AkshayAI-Windows-Setup.exe)
[![Download for Mac](https://img.shields.io/badge/Download-Mac%20(Apple%20silicon)-080C14?style=for-the-badge&logo=apple&logoColor=white)](https://github.com/Akshaynaidu-dev/akshay_skydive_desktop/releases/latest/download/AkshayAI-Mac-AppleSilicon.dmg)

</div>

## Download

| Platform | File | Notes |
| :--- | :--- | :--- |
| **Windows 10/11 (64-bit)** | [AkshayAI-Windows-Setup.exe](https://github.com/Akshaynaidu-dev/akshay_skydive_desktop/releases/latest/download/AkshayAI-Windows-Setup.exe) | Installer. Automatically downloads in your browser once a release is published. |
| **Windows (portable)** | [AkshayAI-Windows-Portable.zip](https://github.com/Akshaynaidu-dev/akshay_skydive_desktop/releases/latest/download/AkshayAI-Windows-Portable.zip) | Unzip anywhere and run `Akshay AI.exe`. No install required. |
| **macOS (Apple silicon)** | [AkshayAI-Mac-AppleSilicon.dmg](https://github.com/Akshaynaidu-dev/akshay_skydive_desktop/releases/latest/download/AkshayAI-Mac-AppleSilicon.dmg) | Open the disk image and drag **Akshay AI** to Applications. |

> Direct `.exe`, `.zip`, and `.dmg` downloads are attached automatically to [GitHub Releases](https://github.com/Akshaynaidu-dev/akshay_skydive_desktop/releases) by the root `.github/workflows/release.yml` workflow and published as `latest`.

## Highlights

- **Hands-free wake word ("Hey Akshay")**: Local Windows `System.Speech` recognition using safe UTF-8 stdin wake phrases, plus AI voice streaming via **Google Gemini (Live & text)**, **OpenAI (Realtime & Responses)**, **OpenRouter**, **DeepSeek**, and local **Ollama** servers.
- **Multilingual workflows**: English, Hindi, and Hinglish commands including *"YouTube par lo-fi music search karo"*, *"कैलकुलेटर खोलो"*, *"neeche scroll karo"*, and *"ruko"*.
- **Safe-by-default approvals**: Defaults to **`matters`** mode so outbound messages, uploads, payments, deletions, and terminal commands ask for confirmation first. Opt into `all` or `never` anytime in **Connections → Approvals**.
- **Switchable background themes**: Supports **Obsidian Dark**, **Midnight Slate**, **Charcoal Ember**, and **Clean Daylight** via CSS theme tokens.
- **Cross-platform browser & speech**: Validates standard Chrome and Edge paths on Windows with default-browser fallback, uses safe `https:` links via `shell.openExternal` on macOS/Linux, and supports macOS `/usr/bin/say` spoken replies.
- **Phase 2 Android roadmap**: See [`docs/ANDROID_ARCHITECTURE.md`](docs/ANDROID_ARCHITECTURE.md) for the planned Kotlin + Jetpack Compose companion app.

## Getting Started (Development)

Requirements: Node.js `>= 22.13.0`.

```bash
npm ci
npm test
npm start
```

## Attribution & License

Released under the **MIT License** (see [`LICENSE`](LICENSE)). Original copyright notices are preserved for:

- **Syam** (`Syam916/syam_skydive`)
- **Saad Kamal and Opensky contributors**

Modifications and hardening maintained by **Akshay** (`Akshay AI`).
