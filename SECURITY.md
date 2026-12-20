# Security Policy

Akshay AI can inspect your screen and assist with mouse and keyboard input, so security safeguards are enabled by default.

## Reporting a Vulnerability

If you discover a security issue, **do not open a public GitHub issue**. Report it privately through this repository's **Security → Advisories** tab with steps to reproduce it.

## Implemented Safeguards

- **Safe-by-default approval guard (`matters`)**: Outbound messages, file uploads, purchases, deletions, and terminal/system commands pause for explicit user confirmation before executing. Users may opt into `all` (confirm clicks & keys) or `never` (hands-free) in **Connections → Approvals**.
- **Emergency Stop**: Pressing **`Esc`** globally or clicking **Stop** increments the session epoch, aborts active network/AI requests, closes speech/dictation subprocesses and stream listeners, and clears pending actions.
- **Window & IPC isolation**: Every Electron `BrowserWindow` (dashboard, floating bar, pulse card, setup, and approval review) enforces `sandbox: true`, `contextIsolation: true`, `nodeIntegration: false`, blocked navigation (`will-navigate`), and denied popups (`setWindowOpenHandler`). IPC handlers validate `event.sender` and `event.senderFrame`.
- **Safe subprocess handling**: Wake-word phrases for `wake.ps1` are passed via UTF-8 stdin JSON instead of command-line arguments; macOS `/usr/bin/say` and Windows PowerShell helpers run with `shell: false` and explicit argument arrays; `readline` interfaces are deterministically closed on stop/exit/quit.
- **Credential & environment isolation**: Desktop API keys are encrypted with OS `safeStorage` and stripped from child process environments so launched browsers and apps never inherit secrets. Web preview API keys stay in session memory only and are never saved to `localStorage`.
- **Strict URL validation**: External links require `https:` with no embedded credentials (`username`/`password`) and a bounded length before opening in the system browser.
- **Local wake-word option**: Windows `"Hey Akshay"` local command recognition runs on-device without streaming idle microphone audio to external providers.
