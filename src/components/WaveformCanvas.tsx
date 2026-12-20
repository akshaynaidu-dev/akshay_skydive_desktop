import { useEffect, useRef } from "react";
import type { AssistantPhase } from "../core/types";

interface WaveformCanvasProps {
  phase: AssistantPhase;
}

const PHASE_COLOR: Record<AssistantPhase, string> = {
  idle: "#06B6D4",
  listening: "#22D3EE",
  thinking: "#67E8F9",
  speaking: "#10B981",
  review: "#F59E0B",
  stopped: "#EF4444",
};

const PHASE_AMPLITUDE: Record<AssistantPhase, number> = {
  idle: 0.18,
  listening: 0.72,
  thinking: 0.45,
  speaking: 0.85,
  review: 0.28,
  stopped: 0.08,
};

export function WaveformCanvas({ phase }: WaveformCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const phaseRef = useRef<AssistantPhase>(phase);

  useEffect(() => {
    phaseRef.current = phase;
  }, [phase]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

    let rafId = 0;
    let time = 0;
    let smoothAmp = PHASE_AMPLITUDE[phaseRef.current];

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.max(1, Math.round(rect.width * dpr));
      canvas.height = Math.max(1, Math.round(rect.height * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    window.addEventListener("resize", resize);

    const draw = () => {
      const rect = canvas.getBoundingClientRect();
      const width = rect.width;
      const height = rect.height;
      const currentPhase = phaseRef.current;
      const targetAmp = PHASE_AMPLITUDE[currentPhase];
      smoothAmp += (targetAmp - smoothAmp) * 0.08;

      ctx.clearRect(0, 0, width, height);

      const centerY = height / 2;
      const bars = 44;
      const gap = width / bars;
      const barWidth = Math.max(2, Math.min(4, gap * 0.42));
      const color = PHASE_COLOR[currentPhase];

      for (let i = 0; i < bars; i++) {
        const norm = i / (bars - 1);
        const envelope = Math.sin(norm * Math.PI);
        const waveA = Math.sin(norm * 9.5 + time * 2.4);
        const waveB = Math.cos(norm * 5.2 - time * 1.6);
        const magnitude = Math.abs(waveA * 0.65 + waveB * 0.35);
        const minHeight = 4;
        const maxHeight = height * 0.72;
        const barHeight = Math.max(
          minHeight,
          minHeight + (maxHeight - minHeight) * envelope * (smoothAmp * 0.6 + magnitude * smoothAmp * 0.55),
        );

        const x = i * gap + (gap - barWidth) / 2;
        const y = centerY - barHeight / 2;
        ctx.fillStyle = color;
        ctx.globalAlpha = 0.22 + envelope * (currentPhase === "idle" ? 0.5 : 0.78);
        ctx.beginPath();
        ctx.roundRect(x, y, barWidth, barHeight, 999);
        ctx.fill();
      }
      ctx.globalAlpha = 1;

      if (!prefersReduced) {
        time += currentPhase === "idle" ? 0.014 : 0.042;
        rafId = window.requestAnimationFrame(draw);
      }
    };

    draw();

    return () => {
      window.removeEventListener("resize", resize);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      data-testid="waveform-canvas"
      data-phase={phase}
      aria-hidden="true"
      className="h-24 w-full max-w-[460px] block"
    />
  );
}
