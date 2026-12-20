import type { ReviewMode } from "./types";

export const DEFAULT_ASSISTANT_NAME = "Akshay";
const GREETINGS = ["hey", "hi", "hello", "okay", "ok"];

const ALIASES: Record<string, string[]> = {
  akshay: ["ak shay", "ok shay", "akshai", "aksha", "aksey"],
  syam: ["sam", "siam", "see am", "sy am", "sham"],
  jarvis: ["jar vis", "service"],
};

export function cleanAssistantName(raw: string): string {
  return String(raw ?? "")
    .replace(/\s+/g, " ")
    .trim();
}

export function isValidAssistantName(raw: string): boolean {
  const cleaned = cleanAssistantName(raw);
  return /^[\p{L}][\p{L} .'-]{1,23}$/u.test(cleaned);
}

export function buildWakePhrases(name: string): string[] {
  const base = cleanAssistantName(name).toLowerCase() || DEFAULT_ASSISTANT_NAME.toLowerCase();
  const variants = Array.from(new Set([base, ...(ALIASES[base] ?? [])]));
  return variants.flatMap((variant) => GREETINGS.map((g) => `${g} ${variant}`));
}

export function escapeRegex(input: string): string {
  return input.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

export function stripWakePrefix(raw: string, assistantName = DEFAULT_ASSISTANT_NAME): string {
  const text = String(raw ?? "").trimStart();
  const base = cleanAssistantName(assistantName).toLowerCase() || DEFAULT_ASSISTANT_NAME.toLowerCase();
  const variants = Array.from(new Set([base, ...(ALIASES[base] ?? [])])).map(escapeRegex);
  const pattern = new RegExp(`^(?:(?:hey|hi|hello|okay|ok)\\s+)?(?:${variants.join("|")})[ ,]+`, "i");
  return text.replace(pattern, "").trim();
}

export function isSafeHttpsUrl(raw: string): boolean {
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

export function isStopCommand(raw: string, assistantName = DEFAULT_ASSISTANT_NAME): boolean {
  const stripped = stripWakePrefix(raw, assistantName).toLowerCase().replace(/[.!?।]+$/u, "").trim();
  return /^(stop|ruko|रुको|abort|cancel)$/u.test(stripped);
}

export interface ParsedCommand {
  normalized: string;
  intent: "stop" | "web_search" | "open_app" | "scroll" | "tab" | "type" | "sensitive" | "general";
  summary: string;
  targetUrl?: string;
  isSensitive: boolean;
  riskReason?: string;
  matchedRule?: string;
  requiresKeyboardOrPointer: boolean;
}

const SENSITIVE_RULES: { rule: string; pattern: RegExp; reason: string }[] = [
  {
    rule: "outbound-message",
    pattern: /\b(send|email|mail|reply|post|tweet|publish|message|whatsapp|bhejo|bhej do)\b/i,
    reason: "This action sends an external message or publishes content outside your computer.",
  },
  {
    rule: "file-upload",
    pattern: /\b(upload|attach|submit file|share file|drive upload)\b/i,
    reason: "This action uploads a local file to a remote website or service.",
  },
  {
    rule: "payment-checkout",
    pattern: /\b(buy|purchase|checkout|pay|payment|order|subscribe|transfer|khareedo)\b/i,
    reason: "This action can initiate a financial transaction or subscription.",
  },
  {
    rule: "destructive-action",
    pattern: /\b(delete|remove|erase|uninstall|format|wipe|trash|hatao|mita do)\b/i,
    reason: "This action permanently deletes or removes data or software.",
  },
  {
    rule: "terminal-command",
    pattern: /\b(run command|powershell|terminal|shell|rm -rf|sudo|regedit|shutdown|restart pc)\b/i,
    reason: "This action runs system-level commands or changes power/OS state.",
  },
];

export function parseCommand(raw: string, assistantName = DEFAULT_ASSISTANT_NAME): ParsedCommand {
  const original = String(raw ?? "").trim();
  if (isStopCommand(original, assistantName)) {
    return {
      normalized: "stop",
      intent: "stop",
      summary: "Session stopped and pending actions cleared.",
      isSensitive: false,
      requiresKeyboardOrPointer: false,
    };
  }

  const command = stripWakePrefix(original, assistantName);
  const clean = command.toLowerCase().replace(/[.!?।]+$/u, "").trim();

  // Check web search / launch (English & Hinglish)
  const normalizedSite = command.replace(/^you tube\b/i, "youtube");
  const reversed = /^search (?:for )?(.+?) on (youtube|google)$/i.exec(normalizedSite);
  const candidate = reversed ? `${reversed[2]} ${reversed[1]}` : normalizedSite;
  const searchMatch = /^(?:search )?(youtube|google)(?: par| pe| mein| me| for)? (.+)$/i.exec(candidate);

  if (searchMatch && !/^google chrome\b/i.test(candidate)) {
    const site = searchMatch[1].toLowerCase();
    const query = searchMatch[2]
      .replace(/^search (?:for )?/i, "")
      .replace(/ search (?:karo|kar do)$/i, "")
      .trim()
      .slice(0, 300);
    if (query) {
      const targetUrl =
        site === "youtube"
          ? `https://www.youtube.com/results?search_query=${encodeURIComponent(query)}`
          : `https://www.google.com/search?q=${encodeURIComponent(query)}`;
      return {
        normalized: `search ${site}: ${query}`,
        intent: "web_search",
        summary: `Prepared safe ${site === "youtube" ? "YouTube" : "Google"} search for "${query}".`,
        targetUrl: isSafeHttpsUrl(targetUrl) ? targetUrl : undefined,
        isSensitive: false,
        requiresKeyboardOrPointer: false,
      };
    }
  }

  // Exact multilingual desktop phrases
  const scrollMap: Record<string, string> = {
    "neeche karo": "Scroll down",
    "neeche scroll karo": "Scroll down",
    "niche scroll karo": "Scroll down",
    "scroll down karo": "Scroll down",
    "scroll down": "Scroll down",
    "नीचे करो": "Scroll down",
    "नीचे स्क्रॉल करो": "Scroll down",
    "upar karo": "Scroll up",
    "upar scroll karo": "Scroll up",
    "scroll up karo": "Scroll up",
    "scroll up": "Scroll up",
    "ऊपर करो": "Scroll up",
    "ऊपर स्क्रॉल करो": "Scroll up",
  };
  if (Object.hasOwn(scrollMap, clean)) {
    return {
      normalized: scrollMap[clean].toLowerCase(),
      intent: "scroll",
      summary: `${scrollMap[clean]} in the active desktop window.`,
      isSensitive: false,
      requiresKeyboardOrPointer: true,
    };
  }

  const tabMap: Record<string, string> = {
    "agla tab": "Switch to next tab",
    "next tab": "Switch to next tab",
    "pichla tab": "Switch to previous tab",
    "previous tab": "Switch to previous tab",
    "naya tab": "Open new tab",
    "new tab": "Open new tab",
  };
  if (Object.hasOwn(tabMap, clean)) {
    return {
      normalized: tabMap[clean].toLowerCase(),
      intent: "tab",
      summary: tabMap[clean],
      isSensitive: false,
      requiresKeyboardOrPointer: true,
    };
  }

  // App open (English, Hindi, Hinglish)
  const openMatch =
    /^(?:open |launch )?(notepad|(?:google )?chrome|calculator|settings|कैलकुलेटर|(?:गूगल )?क्रोम|नोटपैड)(?: (?:ko |को )?(kholo|khol lo|khol do|open karo|open kar do|खोलो|खोल लो|खोल दो))?$/iu.exec(
      clean,
    );
  if (openMatch && (command.toLowerCase().startsWith("open ") || command.toLowerCase().startsWith("launch ") || openMatch[2])) {
    const rawApp = openMatch[1];
    const mapped =
      rawApp === "कैलकुलेटर"
        ? "Calculator"
        : rawApp === "गूगल क्रोम" || rawApp === "क्रोम" || rawApp === "google chrome" || rawApp === "chrome"
          ? "Chrome"
          : rawApp === "नोटपैड" || rawApp === "notepad"
            ? "Notepad"
            : rawApp.charAt(0).toUpperCase() + rawApp.slice(1);
    return {
      normalized: `open ${mapped.toLowerCase()}`,
      intent: "open_app",
      summary: `Launch ${mapped} using validated standard system paths.`,
      isSensitive: false,
      requiresKeyboardOrPointer: false,
    };
  }

  // Type command (English, Hindi, Hinglish)
  const typeMatch = /^(?:likho|लिखो|type karo|type)\s+(.+)$/iu.exec(command);
  if (typeMatch) {
    return {
      normalized: `type ${typeMatch[1]}`,
      intent: "type",
      summary: `Type "${typeMatch[1].slice(0, 80)}" after verifying target region.`,
      isSensitive: false,
      requiresKeyboardOrPointer: true,
    };
  }

  // Sensitivity guard check
  for (const entry of SENSITIVE_RULES) {
    if (entry.pattern.test(command)) {
      return {
        normalized: command.toLowerCase(),
        intent: "sensitive",
        summary: `Request requires review: "${command.slice(0, 96)}"`,
        isSensitive: true,
        riskReason: entry.reason,
        matchedRule: entry.rule,
        requiresKeyboardOrPointer: true,
      };
    }
  }

  return {
    normalized: command.toLowerCase(),
    intent: "general",
    summary: `Queued command for ${assistantName}: "${command.slice(0, 120)}"`,
    isSensitive: false,
    requiresKeyboardOrPointer: false,
  };
}

export function shouldRequireApproval(parsed: ParsedCommand, mode: ReviewMode): boolean {
  if (parsed.intent === "stop") return false;
  if (mode === "never") return false;
  if (mode === "all") return parsed.isSensitive || parsed.requiresKeyboardOrPointer;
  return parsed.isSensitive;
}

export function formatTimestamp(date: Date = new Date()): string {
  const hh = String(date.getHours()).padStart(2, "0");
  const mm = String(date.getMinutes()).padStart(2, "0");
  const ss = String(date.getSeconds()).padStart(2, "0");
  return `${hh}:${mm}:${ss}`;
}
