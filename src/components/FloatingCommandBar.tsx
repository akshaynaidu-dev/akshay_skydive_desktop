import { useState, useRef, useEffect } from "react";
import { GripHorizontal, Mic, ArrowUp, OctagonX, X } from "lucide-react";
import type { AssistantPhase } from "../core/types";

interface FloatingCommandBarProps {
  open: boolean;
  assistantName: string;
  phase: AssistantPhase;
  statusMessage: string;
  onSubmit: (command: string) => void;
  onToggleListening: () => void;
  onStop: () => void;
  onClose: () => void;
}

export function FloatingCommandBar({
  open,
  assistantName,
  phase,
  statusMessage,
  onSubmit,
  onToggleListening,
  onStop,
  onClose,
}: FloatingCommandBarProps) {
  const [input, setInput] = useState("");
  const [position, setPosition] = useState({ x: 0, y: 0 });
  const dragRef = useRef<{ startX: number; startY: number; originX: number; originY: number } | null>(null);

  useEffect(() => {
    const onMove = (e: PointerEvent) => {
      if (!dragRef.current) return;
      const dx = e.clientX - dragRef.current.startX;
      const dy = e.clientY - dragRef.current.startY;
      setPosition({
        x: dragRef.current.originX + dx,
        y: dragRef.current.originY + dy,
      });
    };
    const onUp = () => {
      dragRef.current = null;
    };
    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", onUp);
    return () => {
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
    };
  }, []);

  if (!open) return null;

  const isExpanded = phase !== "idle" && statusMessage.length > 0;

  return (
    <div
      role="region"
      aria-label="Floating command bar"
      data-testid="floating-command-bar"
      style={{
        transform: `translate3d(${position.x}px, ${position.y}px, 0)`,
      }}
      className="fixed bottom-12 left-1/2 z-40 w-[min(92vw,460px)] -translate-x-1/2 rounded-xl border border-[var(--border-strong)] bg-[var(--bg-surface)]/95 shadow-2xl backdrop-blur-md transition-[opacity,transform] duration-200 md:left-[calc(50%+120px)]"
    >
      <div className="flex items-center gap-2 px-3 py-2">
        <button
          type="button"
          aria-label="Drag floating bar"
          onPointerDown={(e) => {
            dragRef.current = {
              startX: e.clientX,
              startY: e.clientY,
              originX: position.x,
              originY: position.y,
            };
          }}
          className="cursor-grab rounded p-1 text-[var(--ink-muted)] hover:text-[var(--ink-primary)] active:cursor-grabbing"
        >
          <GripHorizontal className="h-4 w-4" aria-hidden="true" />
        </button>

        <form
          className="flex flex-1 items-center gap-2"
          onSubmit={(e) => {
            e.preventDefault();
            if (!input.trim()) return;
            onSubmit(input.trim());
            setInput("");
          }}
        >
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder={`Ask ${assistantName}…`}
            aria-label={`Floating command for ${assistantName}`}
            className="min-w-0 flex-1 bg-transparent text-sm text-[var(--ink-primary)] placeholder-[var(--ink-muted)] outline-none"
          />
          <button
            type="button"
            onClick={onToggleListening}
            aria-label={phase === "listening" ? "Stop listening" : "Start voice capture"}
            className={`inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg transition-colors ${
              phase === "listening"
                ? "bg-[var(--accent)] text-[var(--accent-ink)]"
                : "bg-[var(--bg-elevated)] text-[var(--ink-secondary)] hover:bg-[var(--bg-hover)]"
            }`}
          >
            <Mic className="h-4 w-4" aria-hidden="true" />
          </button>
          <button
            type="submit"
            aria-label="Send floating command"
            className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[var(--accent)] text-[var(--accent-ink)] transition-colors hover:bg-[var(--accent-bright)]"
          >
            <ArrowUp className="h-4 w-4" aria-hidden="true" />
          </button>
        </form>

        <button
          type="button"
          onClick={onStop}
          aria-label="Emergency stop"
          className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-[var(--status-stop-ink)] hover:bg-[var(--status-stop)]/15"
        >
          <OctagonX className="h-4 w-4" aria-hidden="true" />
        </button>

        <button
          type="button"
          onClick={onClose}
          aria-label="Hide floating bar"
          className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-[var(--ink-muted)] hover:bg-[var(--bg-subtle)] hover:text-[var(--ink-primary)]"
        >
          <X className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>

      {isExpanded && (
        <div className="border-t border-[var(--border-line)] px-3.5 py-2.5 text-xs text-[var(--ink-secondary)]">
          <div className="flex items-center justify-between gap-2">
            <span className="truncate">{statusMessage}</span>
            <span className="shrink-0 font-mono text-[11px] capitalize text-[var(--accent-bright)]">
              {phase}
            </span>
          </div>
        </div>
      )}
    </div>
  );
}
