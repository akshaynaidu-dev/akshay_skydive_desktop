const { BrowserWindow, ipcMain, app, shell } = require("electron");
const path = require("node:path"),
  fs = require("node:fs"),
  readline = require("node:readline"),
  { spawn } = require("node:child_process");

const { translateCommand, search, setName } = require("./syam-commands");
const nameOf = require("./name");
function isSafeHttpsUrl(raw) {
  try {
    const parsed = new URL(raw);
    return (
      parsed.protocol === "https:" &&
      !parsed.username &&
      !parsed.password &&
      parsed.href.length <= 2048
    );
  } catch {
    return false;
  }
}
function chrome() {
  if (process.platform === "win32") {
    const candidates = [
      ["Google", "Chrome", "Application", "chrome.exe"],
      ["Microsoft", "Edge", "Application", "msedge.exe"],
    ];
    for (const rel of candidates) {
      for (const key of ["ProgramFiles", "ProgramFiles(x86)", "LOCALAPPDATA"]) {
        const root = process.env[key];
        if (!root) continue;
        const exe = path.join(root, ...rel);
        if (fs.existsSync(exe)) return exe;
      }
    }
  }
  throw Error("Chrome installation not found.");
}
async function openUrlSafe(raw) {
  if (!isSafeHttpsUrl(raw)) throw Error("Blocked unsafe URL.");
  if (process.platform === "win32") {
    try {
      const exe = chrome();
      await new Promise((resolve, reject) => {
        const child = spawn(exe, ["--new-tab", raw], {
          stdio: "ignore",
          detached: true,
          shell: false,
        });
        child.once("error", reject);
        child.once("spawn", () => {
          child.unref();
          resolve();
        });
      });
      return "browser";
    } catch {
      // Fallback cleanly to OS default browser when Chrome/Edge is absent.
    }
  }
  await shell.openExternal(raw);
  return "default browser";
}
// PowerShell can't read scripts inside the app archive. They ship unpacked.
const script = (name) =>
  path
    .join(__dirname, name)
    .replace("app.asar" + path.sep, "app.asar.unpacked" + path.sep);
const windows = process.platform === "win32";
// The offline Freefall test needs the developer's Python environment.
const labPython = path.resolve(__dirname, "../../.syam-env/Scripts/python.exe");
function start(adapter) {
  const { nativeTheme } = require("electron");
  const themePath = path.join(app.getPath("userData"), "syam-theme.txt");
  const themes = ["system", "dark", "light"];
  try {
    const t = fs.readFileSync(themePath, "utf8");
    if (themes.includes(t)) nativeTheme.themeSource = t;
  } catch {}
  // A soft chime tells the person their assistant heard them, like a smart
  // speaker.
  const soundPath = path.join(app.getPath("userData"), "syam-sound.txt");
  let sound = true;
  try {
    sound = fs.readFileSync(soundPath, "utf8") !== "off";
  } catch {}
  // The assistant's name doubles as the wake word. People can rename it.
  const namePath = path.join(app.getPath("userData"), "syam-name.txt");
  let name = nameOf.DEFAULT_NAME;
  try {
    const saved = nameOf.clean(fs.readFileSync(namePath, "utf8"));
    if (nameOf.valid(saved)) name = saved;
  } catch {}
  setName(name);
  // "Hey Syam" typed into the box counts as the wake word too.
  const wakeOnly = (text) => {
    const s = String(text || "")
      .trim()
      .toLowerCase()
      .replace(/[,.!?]+/g, "")
      .replace(/\s+/g, " ");
    return (
      s === name.toLowerCase() || nameOf.wakePhrases(name).includes(s)
    );
  };
  let listener,
    wakeRl,
    dictationRl,
    labRl,
    wakeState = "off",
    // "live" or "local" while the person wants the wake word. An AI voice
    // pauses the listener; it comes back when that session ends.
    wakeMode = null,
    idle,
    pending = false;
  const closeRl = (rl) => {
    try {
      rl?.removeAllListeners();
      rl?.close();
    } catch {}
  };
  const state = () => ({
    ...adapter.state(),
    theme: nativeTheme.themeSource,
    wake: wakeState,
    sound,
    name,
    // Wake word uses Windows Speech; TTS supports both Windows and macOS.
    windows,
    speechSupported: windows || process.platform === "darwin",
    lab: windows && fs.existsSync(labPython),
  });
  let chimed = 0;
  function chime(kind = "on") {
    if (!sound || pulse.isDestroyed()) return;
    const now = Date.now();
    // The wake word followed by the voice session is one moment, one sound.
    if (kind === "on" && now - chimed < 1500) return;
    chimed = now;
    pulse.webContents.send("syam:chime", kind);
  }
  function disableWake() {
    clearTimeout(idle);
    wakeState = "off";
    closeRl(wakeRl);
    wakeRl = null;
    if (listener) {
      listener.kill();
      listener = null;
    }
  }
  function enableWake(cloud) {
    if (!windows) {
      notify(
        "wake",
        "Local wake word requires Windows Speech. Use AI voice or type commands on macOS/Linux.",
      );
      return;
    }
    wakeMode = cloud ? "live" : "local";
    const { Listener } = require("./wake");
    const session = new Listener(name);
    const { SystemRoot, APPDATA, LOCALAPPDATA, USERPROFILE, TEMP, PATH } =
      process.env;
    const child = (listener = spawn(
      path.join(SystemRoot, "System32/WindowsPowerShell/v1.0/powershell.exe"),
      ["-NoProfile", "-NonInteractive", "-File", script("wake.ps1")],
      {
        env: { SystemRoot, APPDATA, LOCALAPPDATA, USERPROFILE, TEMP, PATH },
        windowsHide: true,
        stdio: ["pipe", "pipe", "ignore"],
      },
    ));
    child.stdin.on("error", () => {});
    child.stdin.end(JSON.stringify(session.wake), "utf8");
    wakeState = "starting";
    notify("wake", "Starting local speech recognition");
    const failed = () => {
      if (listener === child) {
        disableWake();
        notify(
          "error",
          "Check microphone permission and Windows English (US) speech.",
        );
      }
    };
    child.on("error", failed);
    child.on("exit", failed);
    closeRl(wakeRl);
    wakeRl = readline
      .createInterface({ input: child.stdout })
      .on("line", async (line) => {
        if (listener !== child) return;
        const standby = () => {
          wakeState = cloud ? "armed" : "standby";
          notify(
            "wake",
            cloud
              ? "Say Hey " + name + " to start AI voice"
              : "Say Hey " + name + " to wake",
          );
        };
        if (line === "READY") {
          standby();
          return;
        }
        if (!line.startsWith("HEARD ")) return;
        const cmd = session.hear(line.slice(6), Date.now(), cloud);
        if (!cmd) return;
        if (cmd === "stop") {
          chime("off");
          halt();
          return;
        }
        const startLive = cloud && cmd === "wake";
        clearTimeout(idle);
        if (cmd === "sleep") {
          chime("off");
          generation++;
          standby();
          return;
        }
        chime("on");
        wakeState = cloud ? "armed" : "awake";
        idle = setTimeout(standby, 30000);
        if (cmd === "help") {
          notify(
            "wake",
            "Try open Notepad, open Chrome, open calculator, scroll down or show numbers.",
          );
          return;
        }
        if (cmd === "wake" && !cloud) {
          notify("wake", "Listening for commands for 30 seconds");
          return;
        }
        if (pending || openingPage || adapter.state().active) {
          notify("wake", "Busy. Repeat when ready.");
          return;
        }
        const token = ++generation;
        pending = true;
        if (startLive) {
          disableWake();
          notify(
            "wake",
            "Starting AI voice. Wait for Listening before speaking.",
          );
        } else notify("wake", "Heard · " + cmd);
        try {
          if (cmd === "youtube search") {
            disableWake();
            show();
            await new Promise((r) => setTimeout(r, 300));
            if (token === generation && !w.isDestroyed())
              dictate("YouTube par ");
            return;
          }
          if (cmd === "open youtube") {
            await web(cmd);
            return;
          }
          if (w.isFocused()) w.minimize();
          await new Promise((r) => setTimeout(r, 400));
          if (
            token !== generation ||
            w.isDestroyed() ||
            adapter.state().active ||
            (!startLive && listener !== child) ||
            (startLive && !adapter.state().direct)
          )
            return;
          await adapter.dispatch(
            startLive ? "voice" : "send",
            startLive ? "" : cmd,
          );
        } catch {
          notify("error", "Command interrupted");
        } finally {
          pending = false;
        }
      });
  }
  // Fit the dashboard on small or scaled screens, centered in the work area.
  const area = require("electron").screen.getPrimaryDisplay().workArea;
  const width = Math.min(1060, area.width - 48),
    height = Math.min(738, area.height - 48);
  const w = new BrowserWindow({
    width,
    height,
    x: Math.round(area.x + (area.width - width) / 2),
    y: Math.round(area.y + (area.height - height) / 2),
    minWidth: Math.min(920, width),
    minHeight: Math.min(600, height),
    show: false,
    backgroundColor: "#080C14",
    autoHideMenuBar: true,
    title: name,
    icon: path.join(__dirname, "../assets/syam.png"),
    webPreferences: {
      preload: path.join(__dirname, "syam-preload.js"),
      sandbox: true,
      contextIsolation: true,
      nodeIntegration: false,
    },
  });
  w.removeMenu();
  w.webContents.setWindowOpenHandler(() => ({ action: "deny" }));
  w.webContents.on("will-navigate", (e) => e.preventDefault());
  let generation = 0,
    lab,
    openingPage = false,
    dictation,
    fade,
    speaker,
    speak = false;
  function speakReply(text) {
    if (!speak || listener || dictation || adapter.state().voice || !text)
      return;
    if (speaker) speaker.kill();
    const safeText = String(text).replace(/[\u0000-\u001f\u007f]/g, " ").slice(0, 450);
    if (process.platform === "darwin") {
      const p = (speaker = spawn("/usr/bin/say", ["--", safeText], {
        stdio: ["ignore", "ignore", "ignore"],
        shell: false,
      }));
      p.on("error", () => notify("error", "Speech unavailable"));
      p.on("exit", () => {
        if (speaker === p) speaker = null;
      });
      return;
    }
    if (!windows) return;
    const { SystemRoot, APPDATA, LOCALAPPDATA, USERPROFILE, TEMP, PATH } =
      process.env;
    const p = (speaker = spawn(
      path.join(SystemRoot, "System32/WindowsPowerShell/v1.0/powershell.exe"),
      ["-NoProfile", "-NonInteractive", "-File", script("speak.ps1")],
      {
        env: { SystemRoot, APPDATA, LOCALAPPDATA, USERPROFILE, TEMP, PATH },
        windowsHide: true,
        stdio: ["pipe", "ignore", "ignore"],
      },
    ));
    p.on("error", () => notify("error", "Speech unavailable"));
    p.on("exit", (code) => {
      if (speaker === p) {
        speaker = null;
        if (code) notify("error", "Windows speech could not play");
      }
    });
    p.stdin.on("error", () => {});
    p.stdin.end(safeText);
  }
  const pulse = new BrowserWindow({
    width: 340,
    height: 84,
    show: false,
    frame: false,
    transparent: true,
    focusable: false,
    alwaysOnTop: true,
    resizable: false,
    skipTaskbar: true,
    hasShadow: false,
    webPreferences: {
      preload: path.join(__dirname, "pulse-preload.js"),
      // The chime plays without a click, even while the card is hidden.
      autoplayPolicy: "no-user-gesture-required",
      backgroundThrottling: false,
      sandbox: true,
      contextIsolation: true,
      nodeIntegration: false,
    },
  });
  pulse.webContents.setWindowOpenHandler(() => ({ action: "deny" }));
  pulse.webContents.on("will-navigate", (e) => e.preventDefault());
  pulse.setIgnoreMouseEvents(true);
  pulse.setContentProtection(true);
  pulse.loadFile(path.join(__dirname, "pulse.html"));
  w.on("restore", () => pulse.isDestroyed() || pulse.hide());
  const notify = (kind, text = "") => {
    if (kind === "voice" || kind === "stop") disableWake();
    if (kind === "voice") chime("on");
    if (kind === "ended") {
      chime("off");
      // Hands-free: listen for the wake word again once the AI voice ends.
      if (wakeMode && !listener && !w.isDestroyed())
        setTimeout(() => {
          if (
            wakeMode &&
            !listener &&
            !w.isDestroyed() &&
            !adapter.state().voice
          )
            enableWake(wakeMode === "live");
        }, 900);
    }
    if (!w.isDestroyed())
      w.webContents.send("syam:event", { kind, text, ...state() });
    if (pulse.isDestroyed() || w.isDestroyed()) return;
    if (kind === "stop") {
      pulse.hide();
      return;
    }
    if (
      !w.isFocused() &&
      [
        "voice",
        "heard",
        "missed",
        "wake",
        "step",
        "busy",
        "done",
        "review",
        "notice",
        "reply",
        "paused",
      ].includes(kind)
    ) {
      const a = require("electron").screen.getPrimaryDisplay().workArea;
      const [width, height] = pulse.getSize();
      pulse.setPosition(a.x + a.width - width - 8, a.y + a.height - height - 8);
      pulse.webContents.send("syam:pulse", { kind, text });
      pulse.showInactive();
      clearTimeout(fade);
      // A question or a pause stays until the next event; news fades.
      const keep = ["review", "paused", "notice"].includes(kind);
      fade = setTimeout(
        () => {
          if (pulse.isDestroyed()) return;
          pulse.webContents.send("syam:pulse", null);
          fade = setTimeout(() => pulse.isDestroyed() || pulse.hide(), 260);
        },
        keep ? 9000 : kind === "voice" || kind === "wake" ? 4200 : 3200,
      );
    }
  };
  function halt() {
    wakeMode = null;
    expires = 0;
    disableWake();
    generation++;
    if (speaker) {
      speaker.kill();
      speaker = null;
    }
    closeRl(dictationRl);
    dictationRl = null;
    if (dictation) {
      dictation.kill();
      dictation = null;
    }
    closeRl(labRl);
    labRl = null;
    if (lab) {
      lab.kill();
      lab = null;
    }
    adapter.stop();
    notify("stop", "Session stopped");
  }
  function dictate(prefix = "") {
    if (!windows) {
      notify(
        "error",
        "Local dictation uses Windows Speech. Connect AI voice or type on macOS/Linux.",
      );
      return;
    }
    const { SystemRoot, APPDATA, LOCALAPPDATA, USERPROFILE, TEMP, PATH } =
      process.env;
    const p = (dictation = spawn(
      path.join(SystemRoot, "System32/WindowsPowerShell/v1.0/powershell.exe"),
      ["-NoProfile", "-NonInteractive", "-File", script("dictate.ps1")],
      {
        env: { SystemRoot, APPDATA, LOCALAPPDATA, USERPROFILE, TEMP, PATH },
        windowsHide: true,
        stdio: ["ignore", "pipe", "ignore"],
      },
    ));
    adapter.dictating?.();
    notify("dictating", "Starting Windows speech • English US");
    const resumeToken = generation;
    async function end(text) {
      if (dictation !== p) return;
      dictation = null;
      closeRl(dictationRl);
      dictationRl = null;
      p.kill();
      if (prefix) {
        if (text?.trim()) await web(prefix + text.trim().slice(0, 300));
        else notify("error", "I missed the search. Say YouTube search again.");
        if (
          !w.isDestroyed() &&
          !listener &&
          !adapter.state().active &&
          resumeToken === generation
        )
          enableWake(wakeMode === "live");
        return;
      }
      if (text)
        w.webContents.send(
          "syam:transcript",
          prefix + text.slice(0, prefix ? 300 : 1500),
        );
      notify(
        text ? "dictated" : "error",
        text
          ? "Voice draft ready • review and send"
          : "No speech detected. Check your Windows microphone.",
      );
    }
    closeRl(dictationRl);
    dictationRl = readline
      .createInterface({ input: p.stdout })
      .on("line", (s) => {
        if (dictation !== p) return;
        if (s === "READY" && prefix)
          notify("dictating", "What should I search for on YouTube?");
        else if (s === "READY")
          notify("dictating", "Listening locally • one English command");
        if (s.startsWith("TEXT ")) end(s.slice(5));
      });
    p.on("exit", () => end());
    p.on("error", () => end());
    setTimeout(() => end(), 20000).unref();
  }
  function show() {
    if (!w.isDestroyed()) {
      w.restore();
      w.show();
      w.focus();
    }
  }
  function demo() {
    const env = {
      SystemRoot: process.env.SystemRoot,
      LOCALAPPDATA: process.env.LOCALAPPDATA,
      APPDATA: process.env.APPDATA,
      USERPROFILE: process.env.USERPROFILE,
      PATH: process.env.PATH,
      TEMP: process.env.TEMP,
    };
    const child = (lab = spawn(
      labPython,
      ["-B", path.join(__dirname, "lab.py")],
      { env, windowsHide: true, stdio: ["ignore", "pipe", "ignore"] },
    ));
    notify("lab", "Freefall • starting offline test");
    closeRl(labRl);
    labRl = readline
      .createInterface({ input: child.stdout })
      .on("line", (s) => {
        if (lab === child && s.length < 120) notify("lab", s);
      });
    child.on("error", () => {
      if (lab === child) {
        closeRl(labRl);
        labRl = null;
        lab = null;
        notify("error", "Freefall environment unavailable");
      }
    });
    child.on("exit", (code) => {
      if (lab === child) {
        closeRl(labRl);
        labRl = null;
        lab = null;
        notify(
          code ? "error" : "done",
          code ? "Freefall test failed" : "Offline test completed",
        );
      }
    });
  }
  let lastSite,
    expires = 0;
  async function web(text) {
    const dest = search(text, Date.now() < expires ? lastSite : undefined);
    if (!dest) return false;
    if (openingPage || adapter.state().active) {
      notify("error", "Finish the current task first.");
      return true;
    }
    if (dest === "query") {
      show();
      w.webContents.send(
        "syam:transcript",
        /google/i.test(text) ? "Google par " : "YouTube par ",
      );
      notify(
        "error",
        "Enter your search after the site name, then press Send.",
      );
      return true;
    }
    const id = generation;
    openingPage = true;
    adapter.webCommand?.();
    try {
      const target = await openUrlSafe(dest);
      if (id === generation) {
        lastSite = dest.startsWith("https://www.youtube.com/")
          ? "youtube"
          : "google";
        expires = Date.now() + 120000;
        notify("done", "Opened " + lastSite + " in " + target);
      }
    } catch {
      notify("error", "Could not open the link. Check your default browser.");
    } finally {
      openingPage = false;
    }
    return true;
  }
  ipcMain.handle("syam:action", async (e, op, data) => {
    if (
      w.isDestroyed() ||
      e.sender !== w.webContents ||
      e.senderFrame !== w.webContents.mainFrame
    )
      return;
    if (op === "state") return state();
    if (["chooseFile", "showFile", "forgetFile", "routine"].includes(op)) {
      if (!w.isFocused() || adapter.state().active || occupied())
        return "Stop the current task first.";
      await adapter.taskSetting(op, data, w);
      return state();
    }
    if (op === "analytics" && typeof data === "boolean" && w.isFocused()) {
      await adapter.setAnalytics(data);
      return state();
    }
    if (op === "scan" || op === "install" || op === "daily") {
      if (op === "daily" && typeof data === "boolean") adapter.daily(data);
      if (op === "scan") await adapter.scan();
      if (op === "install" && typeof data === "string")
        await adapter.install(data);
      return state();
    }
    if (op === "theme" && themes.includes(data)) {
      nativeTheme.themeSource = data;
      fs.writeFileSync(themePath, data);
      return state();
    }
    if (op === "sound") {
      sound = data === true;
      fs.writeFileSync(soundPath, sound ? "on" : "off");
      if (sound) {
        chimed = 0;
        chime("on");
      }
      return state();
    }
    if (op === "name") {
      const next = nameOf.clean(data);
      if (!nameOf.valid(next))
        return "Use 2–24 letters, spaces, ' or - only.";
      name = next;
      fs.writeFileSync(namePath, name);
      setName(name);
      adapter.renamed?.(name);
      if (!w.isDestroyed()) w.setTitle(name);
      // The running listener still hears the old name. Restart it.
      if (listener) {
        const cloud = wakeMode === "live";
        disableWake();
        enableWake(cloud);
      }
      notify("note", "Now answering to “Hey " + name + "”");
      return state();
    }
    if (op === "liveReplies" && typeof data === "boolean" && w.isFocused()) {
      adapter.liveReplies(data);
      return state();
    }
    if (op === "speak") {
      speak = data === true;
      if (!speak && speaker) {
        speaker.kill();
        speaker = null;
      }
      notify(
        "note",
        speak ? "Spoken replies enabled for text tasks" : "Replies muted",
      );
      return;
    }
    if (
      op === "stop" ||
      (op === "send" &&
        typeof data === "string" &&
        /^(stop|ruko|रुको)$/i.test(data.trim()))
    )
      return halt();
    if (op === "quit") return app.quit();
    if (openingPage || lab || dictation || pending || adapter.state().active)
      return "Stop the current task first.";
    if (op === "wake") {
      if (listener) {
        halt();
        return;
      }
      const cloud = data === "live";
      if (cloud && !adapter.state().direct)
        return "Connect a direct voice provider first.";
      if (speaker) {
        speaker.kill();
        speaker = null;
      }
      enableWake(cloud);
      return;
    }
    if (listener && op !== "bar") {
      disableWake();
      notify("sync", "Wake listening paused");
    }
    if (op === "voice-settings") {
      await adapter.panel("voice");
      return;
    }
    if (op === "dictate" || op === "voice") {
      if (speaker) {
        speaker.kill();
        speaker = null;
      }
      if (op === "dictate" || !adapter.state().direct) {
        dictate();
        return;
      }
    }
    if (op === "demo") {
      demo();
      return;
    }
    if (
      !["bar", "voice", "ai", "main", "ask", "send", "key", "server"].includes(
        op,
      )
    )
      return;
    const id = ++generation;
    const text = op === "send" && typeof data === "string" ? data.trim() : "";
    if (op === "send" && (!text || text.length > 1500))
      return "Use a command up to 1,500 characters.";
    // A typed "Hey Syam" starts the microphone listener instead of a task.
    if (op === "send" && wakeOnly(text)) {
      if (listener) {
        wakeState = "awake";
        clearTimeout(idle);
        idle = setTimeout(() => {
          wakeState = "standby";
          notify("wake", "Say Hey " + name + " to wake");
        }, 30000);
        notify("wake", "Listening for commands for 30 seconds");
        return;
      }
      if (speaker) {
        speaker.kill();
        speaker = null;
      }
      enableWake(adapter.state().direct === true);
      return;
    }
    if (op === "send" && (await web(text))) return;
    if (["main", "ai", "ask", "key", "server"].includes(op)) {
      await adapter.panel(op);
      return;
    }
    notify(
      "route",
      op === "bar"
        ? "Floating controls opened"
        : op === "voice"
          ? "Voice requested"
          : "Command submitted",
    );
    w.minimize();
    await new Promise((r) => setTimeout(r, 360));
    if (id === generation && !w.isDestroyed()) await adapter.dispatch(op, text);
  });
  w.once("closed", () => {
    disableWake();
    closeRl(dictationRl);
    dictationRl = null;
    closeRl(labRl);
    labRl = null;
    if (speaker) speaker.kill();
    if (dictation) dictation.kill();
    if (lab) lab.kill();
    clearTimeout(fade);
    app.quit();
  });
  w.once("ready-to-show", () => {
    if (!adapter.hidden) show();
    notify(
      "ready",
      process.platform === "darwin"
        ? "Akshay AI macOS controller ready"
        : windows
          ? "Akshay AI Windows controller ready"
          : "Akshay AI desktop controller ready",
    );
  });
  w.loadFile(path.join(__dirname, "syam.html"));
  const occupied = () =>
    !!(openingPage || lab || dictation || pending || speaker);
  return {
    notify,
    show,
    speakReply,
    web,
    window: w,
    occupied,
    acknowledge: () => chime("complete"),
  };
}
module.exports = { start, translateCommand, search, chrome, openUrlSafe, isSafeHttpsUrl };
