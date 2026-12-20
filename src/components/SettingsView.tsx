import { useState } from "react";
import { Shield, Smartphone, Monitor, Laptop, Palette, Check } from "lucide-react";
import { ANDROID_MILESTONES, AUDIT_FIXES, THEMES } from "../core/types";
import type { TargetOS, ThemeId } from "../core/types";

interface SettingsViewProps {
  targetOS: TargetOS;
  theme: ThemeId;
  onTargetOSChange: (os: TargetOS) => void;
  onThemeChange: (theme: ThemeId) => void;
}

type SettingsTab = "appearance" | "permissions" | "audit" | "android";

export function SettingsView({
  targetOS,
  theme,
  onTargetOSChange,
  onThemeChange,
}: SettingsViewProps) {
  const [tab, setTab] = useState<SettingsTab>("appearance");

  return (
    <div className="mx-auto flex w-full max-w-3xl flex-col gap-6">
      <div className="border-b border-[var(--border-line)] pb-5">
        <h1 className="text-2xl font-semibold text-[var(--ink-primary)]">Settings</h1>
        <p className="mt-1 text-sm text-[var(--ink-muted)]">
          Background theme, OS permissions, upstream audit fixes, and Phase 2 Android architecture.
        </p>
      </div>

      <div
        role="tablist"
        aria-label="Settings sections"
        className="inline-flex w-fit flex-wrap items-center gap-1 rounded-lg border border-[var(--border-line)] bg-[var(--bg-rail)] p-1"
      >
        {(
          [
            { id: "appearance", label: "Appearance" },
            { id: "permissions", label: "Permissions & Build" },
            { id: "audit", label: "Audit & Hardening" },
            { id: "android", label: "Android Plan" },
          ] as { id: SettingsTab; label: string }[]
        ).map((item) => (
          <button
            key={item.id}
            type="button"
            role="tab"
            aria-selected={tab === item.id}
            onClick={() => setTab(item.id)}
            className={`whitespace-nowrap rounded-md px-3.5 py-1.5 text-xs font-medium transition-colors ${
              tab === item.id
                ? "bg-[var(--bg-elevated)] text-[var(--ink-primary)]"
                : "text-[var(--ink-muted)] hover:text-[var(--ink-primary)]"
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      {tab === "appearance" && (
        <section className="rounded-xl border border-[var(--border-line)] bg-[var(--bg-surface)] p-6">
          <div className="flex items-center gap-2">
            <Palette className="h-4 w-4 shrink-0 text-[var(--accent-bright)]" aria-hidden="true" />
            <h2 className="text-base font-semibold text-[var(--ink-primary)]">
              Background theme
            </h2>
          </div>
          <p className="mt-1 text-sm text-[var(--ink-muted)]">
            Choose the canvas, surface, and accent palette across the console and waveform.
          </p>

          <div
            role="radiogroup"
            aria-label="Background theme"
            className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2"
          >
            {THEMES.map((option) => {
              const selected = theme === option.id;
              return (
                <button
                  key={option.id}
                  type="button"
                  role="radio"
                  aria-checked={selected}
                  onClick={() => onThemeChange(option.id)}
                  className={`flex flex-col gap-3 rounded-xl border p-4 text-left transition-colors ${
                    selected
                      ? "border-[var(--accent)] bg-[var(--accent-soft)]"
                      : "border-[var(--border-line)] bg-[var(--bg-canvas)] hover:border-[var(--border-strong)]"
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-1.5" aria-hidden="true">
                      <span
                        className="h-5 w-5 rounded border border-black/20"
                        style={{ backgroundColor: option.canvasSwatch }}
                      />
                      <span
                        className="h-5 w-5 rounded border border-black/20"
                        style={{ backgroundColor: option.surfaceSwatch }}
                      />
                      <span
                        className="h-5 w-5 rounded border border-black/20"
                        style={{ backgroundColor: option.accentSwatch }}
                      />
                    </div>
                    {selected && (
                      <span className="inline-flex items-center gap-1 text-xs font-medium text-[var(--accent-bright)]">
                        <Check className="h-3.5 w-3.5" aria-hidden="true" />
                        Active
                      </span>
                    )}
                  </div>
                  <div>
                    <div className="text-sm font-semibold text-[var(--ink-primary)]">
                      {option.name}
                    </div>
                    <p className="mt-0.5 text-xs text-[var(--ink-muted)]">
                      {option.description}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>
        </section>
      )}

      {tab === "permissions" && (
        <div className="flex flex-col gap-5">
          <section className="rounded-xl border border-[var(--border-line)] bg-[var(--bg-surface)] p-6">
            <h2 className="text-base font-semibold text-[var(--ink-primary)]">
              Target desktop platform
            </h2>
            <p className="mt-1 text-sm text-[var(--ink-muted)]">
              Switch between Windows 10/11 and macOS Apple Silicon permission and packaging guidance.
            </p>
            <div className="mt-4 flex flex-wrap gap-2.5">
              <button
                type="button"
                onClick={() => onTargetOSChange("win32")}
                className={`inline-flex items-center gap-2 whitespace-nowrap rounded-lg border px-4 py-2 text-sm font-medium transition-colors ${
                  targetOS === "win32"
                    ? "border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--ink-primary)]"
                    : "border-[var(--border-line)] bg-[var(--bg-canvas)] text-[var(--ink-muted)] hover:text-[var(--ink-primary)]"
                }`}
              >
                <Monitor className="h-4 w-4 shrink-0" aria-hidden="true" />
                Windows 10/11
              </button>
              <button
                type="button"
                onClick={() => onTargetOSChange("darwin")}
                className={`inline-flex items-center gap-2 whitespace-nowrap rounded-lg border px-4 py-2 text-sm font-medium transition-colors ${
                  targetOS === "darwin"
                    ? "border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--ink-primary)]"
                    : "border-[var(--border-line)] bg-[var(--bg-canvas)] text-[var(--ink-muted)] hover:text-[var(--ink-primary)]"
                }`}
              >
                <Laptop className="h-4 w-4 shrink-0" aria-hidden="true" />
                macOS Apple Silicon
              </button>
            </div>

            {targetOS === "win32" ? (
              <div className="mt-5 divide-y divide-[var(--border-line)] border-t border-[var(--border-line)] text-sm">
                <div className="py-3.5">
                  <div className="font-medium text-[var(--ink-primary)]">Microphone privacy</div>
                  <p className="mt-0.5 text-xs text-[var(--ink-muted)]">
                    Allow desktop apps in Settings → Privacy & security → Microphone for local wake word and dictation.
                  </p>
                </div>
                <div className="py-3.5">
                  <div className="font-medium text-[var(--ink-primary)]">Browser launch fallback</div>
                  <p className="mt-0.5 text-xs text-[var(--ink-muted)]">
                    Validates standard Chrome and Edge paths first, then falls back cleanly to the default Windows browser for https: links.
                  </p>
                </div>
                <div className="py-3.5">
                  <div className="font-medium text-[var(--ink-primary)]">Direct release downloads</div>
                  <p className="mt-0.5 font-mono text-xs text-[var(--ink-secondary)]">
                    AkshayAI-Windows-Setup.exe · AkshayAI-Windows-Portable.zip
                  </p>
                </div>
              </div>
            ) : (
              <div className="mt-5 divide-y divide-[var(--border-line)] border-t border-[var(--border-line)] text-sm">
                <div className="py-3.5">
                  <div className="font-medium text-[var(--ink-primary)]">
                    Accessibility & Screen Recording
                  </div>
                  <p className="mt-0.5 text-xs text-[var(--ink-muted)]">
                    Add Akshay AI under System Settings → Privacy & Security for both Accessibility and Screen Recording.
                  </p>
                </div>
                <div className="py-3.5">
                  <div className="font-medium text-[var(--ink-primary)]">
                    Voice & browser support
                  </div>
                  <p className="mt-0.5 text-xs text-[var(--ink-muted)]">
                    Spoken replies use /usr/bin/say safely without shell interpolation. Links open in your default browser via validated https:.
                  </p>
                </div>
                <div className="py-3.5">
                  <div className="font-medium text-[var(--ink-primary)]">Direct release downloads</div>
                  <p className="mt-0.5 font-mono text-xs text-[var(--ink-secondary)]">
                    AkshayAI-Mac-AppleSilicon.dmg · AkshayAI-0.6.2-mac-arm64.zip
                  </p>
                </div>
              </div>
            )}
          </section>

          <section className="rounded-xl border border-[var(--border-line)] bg-[var(--bg-surface)] p-6">
            <h2 className="text-base font-semibold text-[var(--ink-primary)]">
              Attribution & licensing
            </h2>
            <p className="mt-1 text-xs leading-relaxed text-[var(--ink-muted)]">
              MIT License · Maintains original copyright notices for Syam (Syam916) and Saad Kamal and Opensky contributors, with Akshay listed as maintainer for Akshay AI modifications.
            </p>
          </section>
        </div>
      )}

      {tab === "audit" && (
        <section className="rounded-xl border border-[var(--border-line)] bg-[var(--bg-surface)] p-6">
          <div className="flex items-center gap-2">
            <Shield className="h-4 w-4 shrink-0 text-[var(--status-ok)]" aria-hidden="true" />
            <h2 className="text-base font-semibold text-[var(--ink-primary)]">
              Phase 1 audit fixes applied in akshay-ai/
            </h2>
          </div>
          <div className="mt-4 divide-y divide-[var(--border-line)]">
            {AUDIT_FIXES.map((fix) => (
              <div key={fix.id} className="py-4 first:pt-2 last:pb-0">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <h3 className="text-sm font-semibold text-[var(--ink-primary)]">
                    {fix.id}. {fix.title}
                  </h3>
                  <span className="font-mono text-xs text-[var(--ink-muted)]">{fix.scope}</span>
                </div>
                <p className="mt-1 text-xs leading-relaxed text-[var(--ink-muted)]">
                  {fix.summary}
                </p>
              </div>
            ))}
          </div>
        </section>
      )}

      {tab === "android" && (
        <section className="rounded-xl border border-[var(--border-line)] bg-[var(--bg-surface)] p-6">
          <div className="flex items-center gap-2">
            <Smartphone className="h-4 w-4 shrink-0 text-[var(--accent-bright)]" aria-hidden="true" />
            <h2 className="text-base font-semibold text-[var(--ink-primary)]">
              Phase 2 Android companion roadmap
            </h2>
          </div>
          <p className="mt-1 text-sm text-[var(--ink-muted)]">
            Full blueprint saved at{" "}
            <span className="font-mono text-xs text-[var(--ink-secondary)]">
              akshay-ai/docs/ANDROID_ARCHITECTURE.md
            </span>
            . Targets native Kotlin and Jetpack Compose sharing the desktop grammar.
          </p>
          <div className="mt-4 divide-y divide-[var(--border-line)]">
            {ANDROID_MILESTONES.map((item) => (
              <div key={item.step} className="py-4 first:pt-2 last:pb-0">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <h3 className="text-sm font-semibold text-[var(--ink-primary)]">
                    {item.step}. {item.title}
                  </h3>
                  <span className="font-mono text-xs text-[var(--accent-bright)]">
                    {item.module}
                  </span>
                </div>
                <p className="mt-1 text-xs leading-relaxed text-[var(--ink-muted)]">
                  {item.detail}
                </p>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
