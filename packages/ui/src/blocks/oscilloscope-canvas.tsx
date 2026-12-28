/**
 * @registry
 * name="oscilloscope-canvas"
 * type="block"
 * title="OscilloscopeCanvas"
 * description="Tektronix-inspired HiDPI smooth vector CRT oscilloscope with 10×8 technical graticule, phosphor persistence glow, multiple waveforms, FM synthesis, Lissajous XY mode, and freeze toggle."
 */

import * as React from "react";
import { cn } from "../lib/cn";
import { useDial } from "../provider/DialProvider";

export type OscilloscopeWaveform =
  | "sine"
  | "square"
  | "sawtooth"
  | "triangle"
  | "fm"
  | "lissajous";

export interface OscilloscopeCanvasProps {
  waveform?: OscilloscopeWaveform;
  /** Frequency multiplier (Hz scale visual) */
  frequency?: number;
  /** Normalized amplitude [0.05..1] */
  amplitude?: number;
  /** Harmonic / FM modulation index [0..1] */
  modulation?: number;
  /** Optional secondary comparison trace */
  secondaryTrace?: boolean;
  /** Freeze beam trace */
  frozen?: boolean;
  /** Phosphor trace color (defaults to theme screen foreground) */
  traceColor?: string;
  label?: string;
  timebaseLabel?: string;
  voltsLabel?: string;
  height?: number;
  className?: string;
}

function sampleWave(type: OscilloscopeWaveform, phase: number, mod: number): number {
  const wrapped = ((phase % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2);
  switch (type) {
    case "square":
      return Math.tanh(Math.sin(phase) * (6 + mod * 10));
    case "sawtooth":
      return 1 - (wrapped / Math.PI);
    case "triangle":
      return (2 / Math.PI) * Math.asin(Math.sin(phase));
    case "fm":
      return Math.sin(phase + Math.sin(phase * (2 + mod * 3)) * (1.2 + mod * 2.4));
    case "sine":
    default:
      return Math.sin(phase) + Math.sin(phase * 3) * (mod * 0.25);
  }
}

export function OscilloscopeCanvas({
  waveform = "sine",
  frequency = 2.4,
  amplitude = 0.72,
  modulation = 0.25,
  secondaryTrace = false,
  frozen = false,
  traceColor,
  label = "CH1 · VECTOR SCOPE",
  timebaseLabel = "2.0 ms/div",
  voltsLabel = "1.0 V/div",
  height = 200,
  className,
}: OscilloscopeCanvasProps) {
  const canvasRef = React.useRef<HTMLCanvasElement | null>(null);
  const { theme, reducedMotion } = useDial();

  React.useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let rafId = 0;
    let phaseOffset = 0;
    let lastTime = performance.now();

    const defaultColor =
      theme === "oscilloscope"
        ? "#39ff88"
        : theme === "avionics"
          ? "#34f5a3"
          : theme === "eurorack"
            ? "#22d3ee"
            : theme === "field"
              ? "#ff5a1f"
              : "#f05a28";

    const beamColor = traceColor ?? defaultColor;
    const secondaryColor = theme === "oscilloscope" ? "#38bdf8" : "#fbbf24";

    const draw = (now: number) => {
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;
      if (!frozen && !reducedMotion) {
        phaseOffset += dt * (2.2 + frequency * 0.55);
      }

      const dpr = typeof window !== "undefined" ? Math.min(2, window.devicePixelRatio || 1) : 1;
      const rect = canvas.getBoundingClientRect();
      const w = Math.max(240, Math.round(rect.width || 420));
      const h = Math.max(120, Math.round(rect.height || height));

      if (canvas.width !== w * dpr || canvas.height !== h * dpr) {
        canvas.width = w * dpr;
        canvas.height = h * dpr;
      }

      ctx.save();
      ctx.scale(dpr, dpr);

      // Deep CRT phosphor glass background
      ctx.fillStyle = "#040c08";
      ctx.fillRect(0, 0, w, h);

      // Subtle CRT radial vignette
      const grad = ctx.createRadialGradient(w / 2, h / 2, h * 0.1, w / 2, h / 2, w * 0.65);
      grad.addColorStop(0, "rgba(57, 255, 136, 0.06)");
      grad.addColorStop(1, "rgba(0, 0, 0, 0.55)");
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, w, h);

      // Tektronix 10x8 graticule lines
      const cols = 10;
      const rows = 8;
      ctx.strokeStyle = "rgba(110, 195, 150, 0.16)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      for (let c = 1; c < cols; c++) {
        const x = Math.round((w / cols) * c) + 0.5;
        ctx.moveTo(x, 0);
        ctx.lineTo(x, h);
      }
      for (let r = 1; r < rows; r++) {
        const y = Math.round((h / rows) * r) + 0.5;
        ctx.moveTo(0, y);
        ctx.lineTo(w, y);
      }
      ctx.stroke();

      // Center crosshairs with calibrated sub-ticks
      ctx.strokeStyle = "rgba(110, 195, 150, 0.32)";
      ctx.beginPath();
      ctx.moveTo(0, h / 2 + 0.5);
      ctx.lineTo(w, h / 2 + 0.5);
      ctx.moveTo(w / 2 + 0.5, 0);
      ctx.lineTo(w / 2 + 0.5, h);
      for (let i = 0; i <= cols * 5; i++) {
        const tx = (w / (cols * 5)) * i;
        ctx.moveTo(tx, h / 2 - 3);
        ctx.lineTo(tx, h / 2 + 3);
      }
      for (let j = 0; j <= rows * 5; j++) {
        const ty = (h / (rows * 5)) * j;
        ctx.moveTo(w / 2 - 3, ty);
        ctx.lineTo(w / 2 + 3, ty);
      }
      ctx.stroke();

      // Helper to stroke smooth luminous vector beam
      const drawBeam = (
        strokeStyle: string,
        computePoint: (t: number) => { x: number; y: number },
        steps: number,
      ) => {
        ctx.save();
        ctx.lineJoin = "round";
        ctx.lineCap = "round";

        // Outer soft phosphor bloom
        ctx.strokeStyle = strokeStyle;
        ctx.shadowColor = strokeStyle;
        ctx.shadowBlur = 12;
        ctx.lineWidth = 3.2;
        ctx.globalAlpha = 0.45;
        ctx.beginPath();
        for (let i = 0; i <= steps; i++) {
          const p = computePoint(i / steps);
          if (i === 0) ctx.moveTo(p.x, p.y);
          else ctx.lineTo(p.x, p.y);
        }
        ctx.stroke();

        // Crisp high-intensity core trace
        ctx.shadowBlur = 4;
        ctx.lineWidth = 1.9;
        ctx.globalAlpha = 0.98;
        ctx.stroke();
        ctx.restore();
      };

      const ampPx = h * 0.37 * Math.max(0.08, Math.min(1, amplitude));

      if (waveform === "lissajous") {
        const ratio = Math.max(1, Math.round(frequency));
        drawBeam(
          beamColor,
          (t) => {
            const theta = t * Math.PI * 2;
            const x = w / 2 + Math.sin(theta * ratio + phaseOffset) * (w * 0.34 * amplitude);
            const y = h / 2 + Math.sin(theta * (ratio + 1) + modulation * Math.PI) * ampPx;
            return { x, y };
          },
          260,
        );
      } else {
        if (secondaryTrace) {
          drawBeam(
            secondaryColor,
            (t) => {
              const phase = t * Math.PI * 2 * (frequency * 0.5) - phaseOffset * 0.65;
              return {
                x: t * w,
                y: h / 2 - Math.cos(phase) * (ampPx * 0.62),
              };
            },
            200,
          );
        }

        drawBeam(
          beamColor,
          (t) => {
            const phase = t * Math.PI * 2 * frequency - phaseOffset;
            const sample = sampleWave(waveform, phase, modulation);
            return {
              x: t * w,
              y: h / 2 - sample * ampPx,
            };
          },
          260,
        );
      }

      ctx.restore();

      if (!frozen && !reducedMotion) {
        rafId = requestAnimationFrame(draw);
      }
    };

    rafId = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(rafId);
  }, [amplitude, frequency, frozen, height, modulation, reducedMotion, secondaryTrace, theme, traceColor, waveform]);

  return (
    <div className={cn("dial-panel overflow-hidden p-2.5", className)}>
      <div className="mb-2 flex flex-wrap items-center justify-between gap-2 px-1">
        <div className="flex items-center gap-2">
          <span
            aria-hidden="true"
            className={cn(
              "h-2 w-2 rounded-full",
              frozen
                ? "bg-[var(--dial-warning)]"
                : "bg-[var(--dial-success)] shadow-[0_0_8px_var(--dial-success)]",
            )}
          />
          <span className="dial-etched">{label}</span>
        </div>
        <div className="flex items-center gap-3 font-[family-name:var(--dial-font-mono)] text-[10px] text-[var(--dial-muted)] dial-tabular">
          <span>{timebaseLabel}</span>
          <span>{voltsLabel}</span>
          <span className="uppercase text-[var(--dial-accent)]">{waveform}</span>
        </div>
      </div>

      <div className="dial-screen relative overflow-hidden p-0">
        <canvas
          ref={canvasRef}
          aria-label={`${label} ${waveform} oscilloscope trace`}
          className="block w-full"
          style={{ height }}
        />
        {frozen && (
          <span className="pointer-events-none absolute top-2 right-2 rounded bg-black/70 px-2 py-0.5 font-[family-name:var(--dial-font-mono)] text-[10px] font-bold tracking-widest text-[var(--dial-warning)] uppercase">
            HOLD
          </span>
        )}
      </div>
    </div>
  );
}
