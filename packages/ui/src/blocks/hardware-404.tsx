/**
 * @registry
 * name="hardware-404"
 * type="block"
 * title="Hardware404"
 * description="Interactive Signal-Lost 404 instrument screen with a live frequency tuner slider/control to re-acquire carrier lock (440.0 Hz)."
 * dependencies="clsx,tailwind-merge"
 */

import * as React from "react";
import { RefreshIcon } from "../icons/DialIcon";
import { cn } from "../lib/cn";
import { useDial } from "../provider/DialProvider";

export interface Hardware404Props extends React.HTMLAttributes<HTMLDivElement> {
  targetHz?: number;
  onReturnHome?: () => void;
}

export function Hardware404({
  targetHz = 440,
  onReturnHome,
  className,
  ...props
}: Hardware404Props) {
  const { playSound } = useDial();
  const [freq, setFreq] = React.useState(392);
  const delta = Math.abs(freq - targetHz);
  const locked = delta <= 4;

  const wavePoints = React.useMemo(() => {
    const pts: string[] = [];
    for (let x = 0; x <= 240; x += 6) {
      const noise = locked ? 0 : Math.sin(x * 0.7 + freq) * Math.min(18, delta * 0.35);
      const y = 32 + Math.sin((x / 240) * Math.PI * 6) * (locked ? 16 : 6) + noise;
      pts.push(`${x},${y.toFixed(1)}`);
    }
    return pts.join(" ");
  }, [freq, delta, locked]);

  return (
    <div className={cn("dial-panel flex flex-col gap-3.5 p-5", className)} {...props}>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="dial-etched">
          ERR 404 // {locked ? "CARRIER LOCKED" : "NO CARRIER SIGNAL"}
        </span>
        <span
          className={cn(
            "dial-tabular rounded px-2 py-0.5 font-[family-name:var(--dial-font-mono)] text-[10px] font-bold",
            locked ? "bg-[var(--dial-success)] text-white" : "bg-[var(--dial-danger)] text-white",
          )}
        >
          {locked ? "LOCK 440Hz" : "LOSS OF SIGNAL"}
        </span>
      </div>

      <div className="dial-screen flex flex-col items-center gap-2 p-4">
        <div className="dial-tabular text-4xl font-bold tracking-widest text-[var(--dial-screen-accent)]">
          {locked ? "200" : "404"}
        </div>
        <svg viewBox="0 0 240 64" className="h-14 w-full max-w-xs">
          <polyline
            fill="none"
            stroke={locked ? "var(--dial-success)" : "var(--dial-screen-accent)"}
            strokeWidth="2"
            points={wavePoints}
          />
        </svg>
        <div className="dial-tabular text-[11px] opacity-80">
          TUNER: {freq}.0 Hz · TARGET: {targetHz}.0 Hz
        </div>
      </div>

      <div className="flex flex-col gap-1.5">
        <div className="flex items-center justify-between text-xs">
          <span className="dial-etched">MANUAL CARRIER TUNING</span>
          <button
            type="button"
            onClick={() => {
              playSound("toggle-on");
              setFreq(targetHz);
            }}
            className="inline-flex cursor-pointer items-center gap-1 font-[family-name:var(--dial-font-mono)] text-[10px] font-bold text-[var(--dial-accent)] hover:underline"
          >
            <RefreshIcon size={11} /> AUTO-LOCK {targetHz}Hz
          </button>
        </div>
        <input
          type="range"
          min={360}
          max={500}
          value={freq}
          onChange={(e) => {
            const v = Number(e.target.value);
            setFreq(v);
            if (Math.abs(v - targetHz) <= 4) playSound("detent", 0.9);
          }}
          aria-label="Tune carrier frequency"
          className="w-full accent-[var(--dial-accent)]"
        />
      </div>

      <div className="flex items-center justify-between gap-2">
        <span className="text-xs text-[var(--dial-muted)]">
          {locked ? "Route carrier re-established." : "Tune to 440 Hz to recover signal path."}
        </span>
        <button
          type="button"
          onClick={() => {
            playSound("click");
            onReturnHome?.();
          }}
          className="dial-tactile cursor-pointer rounded-[var(--dial-radius-sm)] bg-[var(--dial-accent)] px-3.5 py-1.5 font-[family-name:var(--dial-font-mono)] text-xs font-bold text-[var(--dial-accent-fg)]"
        >
          RETURN TO BASE
        </button>
      </div>
    </div>
  );
}
