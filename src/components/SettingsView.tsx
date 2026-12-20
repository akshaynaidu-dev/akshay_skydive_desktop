import { useState } from "react";
import { Shield, Smartphone, Monitor, Laptop } from "lucide-react";
import { ANDROID_MILESTONES, AUDIT_FIXES } from "../core/types";
import type { TargetOS } from "../core/types";

interface SettingsViewProps {
  targetOS: TargetOS;
  onTargetOSChange: (os: TargetOS) => void;
}

type SettingsTab = "permissions" | "audit" | "android";

export function SettingsView({ targetOS, onTargetOSChange }: SettingsViewProps) {
  const [tab, setTab] = useState<SettingsTab>("permissions");

  return (
    <div className="mx-auto flex w-full max-w-3xl flex-col gap-6">
      <div className="border-b border-white/[0.08] pb-5">
        <h1 className="text-2xl font-semibold text-[#F1F5F9]">Settings</h1>
        <p className="mt-1 text-sm text-[#94A3B8]">
          OS permissions, upstream audit fixes applied in the desktop codebase, and Phase 2 Android architecture.
        </p>
      </div>

      <div
        role="tablist"
        aria-label="Settings sections"
        className="inline-flex w-fit flex-wrap items-center gap-1 rounded-lg border border-white/[0.08] bg-[#05080F] p-1"
      >
        <button
          type="button"
          role="tab"
          aria-selected={tab === "permissions"}
          onClick={() => setTab("permissions")}
          className={`whitespace-nowrap rounded-md px-3.5 py-1.5 text-xs font-medium transition-colors ${
            tab === "permissions"
              ? "bg-[#161F33] text-[#F1F5F9]"
              : "text-[#94A3B8] hover:text-[#F1F5F9]"
          }`}
        >
          Permissions & Build
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={tab === "audit"}
          onClick={() => setTab("audit")}
          className={`whitespace-nowrap rounded-md px-3.5 py-1.5 text-xs font-medium transition-colors ${
            tab === "audit"
              ? "bg-[#161F33] text-[#F1F5F9]"
              : "text-[#94A3B8] hover:text-[#F1F5F9]"
          }`}
        >
          Audit & Hardening
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={tab === "android"}
          onClick={() => setTab("android")}
          className={`whitespace-nowrap rounded-md px-3.5 py-1.5 text-xs font-medium transition-colors ${
            tab === "android"
              ? "bg-[#161F33] text-[#F1F5F9]"
              : "text-[#94A3B8] hover:text-[#F1F5F9]"
          }`}
        >
          Android Plan
        </button>
      </div>

      {tab === "permissions" && (
        <div className="flex flex-col gap-5">
          <section className="rounded-xl border border-white/[0.08] bg-[#101726] p-6">
            <h2 className="text-base font-semibold text-[#F1F5F9]">Target desktop platform</h2>
            <p className="mt-1 text-sm text-[#94A3B8]">
              Switch between Windows 10/11 and macOS Apple Silicon permission and packaging guidance.
            </p>
            <div className="mt-4 flex flex-wrap gap-2.5">
              <button
                type="button"
                onClick={() => onTargetOSChange("win32")}
                className={`inline-flex items-center gap-2 whitespace-nowrap rounded-lg border px-4 py-2 text-sm font-medium transition-colors ${
                  targetOS === "win32"
                    ? "border-[#06B6D4]/70 bg-[#06B6D4]/10 text-[#F1F5F9]"
                    : "border-white/[0.08] bg-[#080C14] text-[#94A3B8] hover:text-[#F1F5F9]"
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
                    ? "border-[#06B6D4]/70 bg-[#06B6D4]/10 text-[#F1F5F9]"
                    : "border-white/[0.08] bg-[#080C14] text-[#94A3B8] hover:text-[#F1F5F9]"
                }`}
              >
                <Laptop className="h-4 w-4 shrink-0" aria-hidden="true" />
                macOS Apple Silicon
              </button>
            </div>

            {targetOS === "win32" ? (
              <div className="mt-5 divide-y divide-white/[0.08] border-t border-white/[0.08] text-sm">
                <div className="py-3.5">
                  <div className="font-medium text-[#F1F5F9]">Microphone privacy</div>
                  <p className="mt-0.5 text-xs text-[#94A3B8]">
                    Allow desktop apps in Settings → Privacy & security → Microphone for local wake word and dictation.
                  </p>
                </div>
                <div className="py-3.5">
                  <div className="font-medium text-[#F1F5F9]">Browser launch fallback</div>
                  <p className="mt-0.5 text-xs text-[#94A3B8]">
                    Validates standard Chrome and Edge paths first, then falls back cleanly to the default Windows browser for https: links.
                  </p>
                </div>
                <div className="py-3.5">
                  <div className="font-medium text-[#F1F5F9]">Release artifacts</div>
                  <p className="mt-0.5 font-mono text-xs text-[#CBD5E1]">
                    AkshayAI-0.6.2-win-x64-Setup.exe · AkshayAI-0.6.2-win-x64.zip
                  </p>
                </div>
              </div>
            ) : (
              <div className="mt-5 divide-y divide-white/[0.08] border-t border-white/[0.08] text-sm">
                <div className="py-3.5">
                  <div className="font-medium text-[#F1F5F9]">Accessibility & Screen Recording</div>
                  <p className="mt-0.5 text-xs text-[#94A3B8]">
                    Add Akshay AI under System Settings → Privacy & Security for both Accessibility and Screen Recording.
                  </p>
                </div>
                <div className="py-3.5">
                  <div className="font-medium text-[#F1F5F9]">Voice & browser support</div>
                  <p className="mt-0.5 text-xs text-[#94A3B8]">
                    Spoken replies use /usr/bin/say safely without shell interpolation. Links open in your default browser via validated https:.
                  </p>
                </div>
                <div className="py-3.5">
                  <div className="font-medium text-[#F1F5F9]">Release artifacts</div>
                  <p className="mt-0.5 font-mono text-xs text-[#CBD5E1]">
                    AkshayAI-0.6.2-mac-arm64.dmg · AkshayAI-0.6.2-mac-arm64.zip
                  </p>
                </div>
              </div>
            )}
          </section>

          <section className="rounded-xl border border-white/[0.08] bg-[#101726] p-6">
            <h2 className="text-base font-semibold text-[#F1F5F9]">Attribution & licensing</h2>
            <p className="mt-1 text-xs leading-relaxed text-[#94A3B8]">
              MIT License · Maintains original copyright notices for Syam (Syam916) and Saad Kamal and Opensky contributors, with Akshay listed as maintainer for Akshay AI modifications.
            </p>
          </section>
        </div>
      )}

      {tab === "audit" && (
        <section className="rounded-xl border border-white/[0.08] bg-[#101726] p-6">
          <div className="flex items-center gap-2">
            <Shield className="h-4 w-4 shrink-0 text-[#10B981]" aria-hidden="true" />
            <h2 className="text-base font-semibold text-[#F1F5F9]">
              Phase 1 audit fixes applied in akshay-ai/
            </h2>
          </div>
          <div className="mt-4 divide-y divide-white/[0.08]">
            {AUDIT_FIXES.map((fix) => (
              <div key={fix.id} className="py-4 first:pt-2 last:pb-0">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <h3 className="text-sm font-semibold text-[#F1F5F9]">
                    {fix.id}. {fix.title}
                  </h3>
                  <span className="font-mono text-xs text-[#94A3B8]">{fix.scope}</span>
                </div>
                <p className="mt-1 text-xs leading-relaxed text-[#94A3B8]">{fix.summary}</p>
              </div>
            ))}
          </div>
        </section>
      )}

      {tab === "android" && (
        <section className="rounded-xl border border-white/[0.08] bg-[#101726] p-6">
          <div className="flex items-center gap-2">
            <Smartphone className="h-4 w-4 shrink-0 text-[#22D3EE]" aria-hidden="true" />
            <h2 className="text-base font-semibold text-[#F1F5F9]">
              Phase 2 Android companion roadmap
            </h2>
          </div>
          <p className="mt-1 text-sm text-[#94A3B8]">
            Full blueprint saved at{" "}
            <span className="font-mono text-xs text-[#CBD5E1]">
              akshay-ai/docs/ANDROID_ARCHITECTURE.md
            </span>
            . Targets native Kotlin and Jetpack Compose sharing the desktop grammar.
          </p>
          <div className="mt-4 divide-y divide-white/[0.08]">
            {ANDROID_MILESTONES.map((item) => (
              <div key={item.step} className="py-4 first:pt-2 last:pb-0">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <h3 className="text-sm font-semibold text-[#F1F5F9]">
                    {item.step}. {item.title}
                  </h3>
                  <span className="font-mono text-xs text-[#22D3EE]">{item.module}</span>
                </div>
                <p className="mt-1 text-xs leading-relaxed text-[#94A3B8]">{item.detail}</p>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
