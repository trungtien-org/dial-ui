/**
 * @registry
 * name="spectrum-analyzer"
 * type="block"
 * title="SpectrumAnalyzer"
 * description="Real-time multi-band frequency spectrum analyzer with smooth peak caps and theme-reactive phosphor/OLED finish."
 */

import * as React from "react";
import { cn } from "../lib/cn";
import { useDial } from "../provider/DialProvider";

export interface SpectrumAnalyzerProps {
  /** Normalized energy [0..1] driving live FFT bar simulation */
  energy?: number;
  /** Frequency tilt [0..1] (0 = bass heavy, 1 = treble bright) */
  tilt?: number;
  /** Resonance peak center [0..1] */
  peakCenter?: number;
  bands?: number;
  active?: boolean;
  label?: string;
  className?: string;
}

export function SpectrumAnalyzer({
  energy = 0.7,
  tilt = 0.45,
  peakCenter = 0.35,
  bands = 16,
  active = true,
  label = "FFT SPECTRUM",
  className,
}: SpectrumAnalyzerProps) {
  const { reducedMotion } = useDial();
  const [phase, setPhase] = React.useState(0);

  React.useEffect(() => {
    if (!active || reducedMotion) return;
    const timer = window.setInterval(() => {
      setPhase((p) => p + 0.32);
    }, 90);
    return () => window.clearInterval(timer);
  }, [active, reducedMotion]);

  const values = React.useMemo(() => {
    return Array.from({ length: bands }).map((_, idx) => {
      const x = idx / Math.max(1, bands - 1);
      const slope = 1 - Math.abs(x - tilt) * 0.72;
      const resonantBump = Math.exp(-Math.pow((x - peakCenter) * 4.5, 2)) * 0.42;
      const ripple = active ? (Math.sin(phase + idx * 0.7) * 0.14 + 0.14) : 0;
      const raw = (slope * 0.55 + resonantBump + ripple) * energy;
      return Math.max(0.06, Math.min(1, raw));
    });
  }, [active, bands, energy, peakCenter, phase, tilt]);

  return (
    <div className={cn("dial-panel flex flex-col gap-2 p-3", className)}>
      <div className="flex items-center justify-between gap-2">
        <span className="dial-etched">{label}</span>
        <span className="font-[family-name:var(--dial-font-mono)] text-[10px] text-[var(--dial-muted)]">
          20Hz — 20kHz
        </span>
      </div>

      <div className="dial-screen flex h-28 items-end gap-1.5 px-3 pt-4 pb-2.5">
        {values.map((val, idx) => {
          const pct = Math.round(val * 100);
          const color =
            pct > 84
              ? "var(--dial-danger)"
              : pct > 64
                ? "var(--dial-warning)"
                : "var(--dial-screen-accent)";
          return (
            <div key={idx} className="relative flex h-full flex-1 flex-col justify-end">
              <div
                className="w-full rounded-t-[2px] transition-[height] duration-100"
                style={{
                  height: `${pct}%`,
                  background: `linear-gradient(180deg, ${color} 0%, var(--dial-screen-fg) 140%)`,
                  boxShadow: `0 0 8px ${color}`,
                }}
              />
            </div>
          );
        })}
      </div>
    </div>
  );
}
