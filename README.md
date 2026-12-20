<div align="center">
<img src="akshay-ai/assets/icon.svg" width="96" alt="Akshay AI logo" />

# Akshay AI

**Control your desktop with your voice.** Ask Akshay to open an app, search the web, type a note, or scroll through a page while you stay in control. Works in **English, Hindi, and Hinglish**.

[![Download for Windows](https://img.shields.io/badge/Download-Windows%2010%2F11-06B6D4?style=for-the-badge&logo=windows&logoColor=white)](https://github.com/OWNER/REPO/releases/latest/download/AkshayAI-Windows-Setup.exe)
[![Download for Mac](https://img.shields.io/badge/Download-Mac%20(Apple%20silicon)-080C14?style=for-the-badge&logo=apple&logoColor=white)](https://github.com/OWNER/REPO/releases/latest/download/AkshayAI-Mac-AppleSilicon.dmg)

</div>

## Download

| Platform | File | Notes |
| :--- | :--- | :--- |
| **Windows 10/11 (64-bit)** | [AkshayAI-Windows-Setup.exe](https://github.com/OWNER/REPO/releases/latest/download/AkshayAI-Windows-Setup.exe) | Installer. Automatically downloads in your browser once a release is published. |
| **Windows (portable)** | [AkshayAI-Windows-Portable.zip](https://github.com/OWNER/REPO/releases/latest/download/AkshayAI-Windows-Portable.zip) | Unzip anywhere and run `Akshay AI.exe`. No install required. |
| **macOS (Apple silicon)** | [AkshayAI-Mac-AppleSilicon.dmg](https://github.com/OWNER/REPO/releases/latest/download/AkshayAI-Mac-AppleSilicon.dmg) | Open the disk image and drag **Akshay AI** to Applications. |

> **Setup note:** Replace `OWNER/REPO` above with your GitHub username and repository name (for example `akshay/akshay-ai`). Direct `.exe`, `.zip`, and `.dmg` downloads are hosted on **GitHub Releases**—not inside the source root—and are built automatically by [`.github/workflows/release.yml`](.github/workflows/release.yml) when you push tag `v0.6.2` or run **Actions → Release → Run workflow**.

**First launch:** unsigned Windows builds and ad-hoc signed macOS builds ask for OS permission approval (Microphone, Screen Recording, and Accessibility on macOS).

## What's Inside This Repository

| Path | Description |
| :--- | :--- |
| `src/` | Interactive **Akshay AI** desktop console web preview with switchable background themes (**Obsidian Dark**, **Midnight Slate**, **Charcoal Ember**, **Clean Daylight**), reactive waveform, multilingual starters, Approval Review Card, Floating Command Bar, and `node:test` unit suite (`src/core/intentEngine.test.ts`). |
| `akshay-ai/` | Complete audited and hardened **Electron desktop codebase** (`appId: app.akshayai.desktop`), cross-platform browser/TTS fallbacks, `reviewMode: "matters"` safe defaults, multi-theme tokens, unit tests, and `electron-builder` packaging config. |
| `.github/workflows/` | Root GitHub Actions **CI** (`ci.yml`) and **Release** (`release.yml`) workflows that build Windows (`.exe` + `.zip`) and macOS Apple Silicon (`.dmg` + `.zip`) installers and attach them to **Releases**. |
| `akshay-ai/docs/ANDROID_ARCHITECTURE.md` | Phase 2 **Android Companion Architecture Plan** (Kotlin + Jetpack Compose, shared multilingual command grammar, `AccessibilityService`, `MediaProjection`, overlay Stop button, Keystore vault). |

## Key Features & Safeguards

- **Multilingual Commands**: Supports English, Hindi, and Hinglish wake and command phrases (`"Hey Akshay"`, `"YouTube par lo-fi music search karo"`, `"कैलकुलेटर खोलो"`, `"neeche scroll karo"`, `"ruko"`).
- **Safe-by-Default Approval Guard**: Defaults to `matters` mode—pausing for confirmation before sends, uploads, payments, deletions, or system commands. Users can switch to `all` or `never` (hands-free) in **Connections**.
- **Switchable Background Themes**: Change the console background theme anytime in **Settings → Appearance** (**Obsidian Dark**, **Midnight Slate**, **Charcoal Ember**, or **Clean Daylight**).
- **Emergency Stop**: Pressing **`Esc`** globally or clicking **Stop** aborts active streams, listening, and queued automation immediately.
- **Hardened Electron & Subprocess Hygiene**: Enforces `sandbox: true`, `contextIsolation: true`, `nodeIntegration: false`, blocked navigation/popups on every window, UTF-8 stdin wake-phrase passing (`wake.ps1`), deterministic `readline` cleanup, and credential-free `https:` URL validation.
- **Credential Isolation**: API keys are encrypted via OS `safeStorage` in the desktop app and stripped from child process environments. Never stored in browser `localStorage`.

See [`SECURITY.md`](SECURITY.md) for the full security policy.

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

### Build Direct `.exe`, `.zip`, and `.dmg` Downloads on GitHub

```bash
git tag v0.6.2
git push origin v0.6.2
```

Once the **Release** workflow finishes, all direct browser-download links in the **Download** table above go live automatically on your GitHub **Releases** page.

## License & Attribution

MIT License — see [`LICENSE`](LICENSE). Preserves original copyright notices for **Syam** (`Syam916`) and **Saad Kamal and Opensky contributors**, with **Akshay** listed as maintainer for Akshay AI modifications.
