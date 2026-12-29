/**
 * @registry
 * name="focus-timer"
 * type="block"
 * title="FocusTimer"
 * description="Working mechanical Pomodoro & studio interval chronometer with SVG circular dial arc, mode presets, and Web Audio completion chime."
 * dependencies="clsx,tailwind-merge"
 */

import * as React from "react";
import { PauseIcon, PlayIcon, RefreshIcon } from "../icons/DialIcon";
import { cn } from "../lib/cn";
import { useDial } from "../provider/DialProvider";

export interface FocusTimerProps extends React.HTMLAttributes<HTMLDivElement> {
  defaultMinutes?: number;
}

const PRESETS = [
  { id: "focus", label: "DEEP 25", seconds: 25 * 60 },
  { id: "sprint", label: "SPRINT 15", seconds: 15 * 60 },
  { id: "break", label: "BREAK 05", seconds: 5 * 60 },
] as const;

export function FocusTimer({
  defaultMinutes = 25,
  className,
  ...props
}: FocusTimerProps) {
  const { playSound } = useDial();
  const [total, setTotal] = React.useState(defaultMinutes * 60);
  const [remaining, setRemaining] = React.useState(defaultMinutes * 60);
  const [running, setRunning] = React.useState(false);

  React.useEffect(() => {
    if (!running) return;
    const id = window.setInterval(() => {
      setRemaining((r) => {
        if (r <= 1) {
          setRunning(false);
          playSound("toggle-on");
          return 0;
        }
        return r - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [running, playSound]);

  const pct = total > 0 ? remaining / total : 0;
  const radius = 44;
  const circ = 2 * Math.PI * radius;
  const mm = String(Math.floor(remaining / 60)).padStart(2, "0");
  const ss = String(remaining % 60).padStart(2, "0");

  return (
    <div className={cn("dial-panel flex flex-col items-center gap-3.5 p-4", className)} {...props}>
      <div className="flex w-full items-center justify-between">
        <span className="dial-etched">CHRONO FOCUS TIMER</span>
        <span className="dial-etched text-[11px]">
          {running ? "RUNNING" : "STANDBY"}
        </span>
      </div>

      {/* Circular Precision Gauge */}
      <div className="relative flex h-32 w-32 items-center justify-center">
        <svg viewBox="0 0 108 108" className="h-full w-full -rotate-90">
          <circle
            cx="54"
            cy="54"
            r={radius}
            fill="none"
            stroke="var(--dial-track-bg)"
            strokeWidth="7"
          />
          <circle
            cx="54"
            cy="54"
            r={radius}
            fill="none"
            stroke="var(--dial-accent)"
            strokeWidth="7"
            strokeLinecap="round"
            strokeDasharray={circ}
            strokeDashoffset={circ * (1 - pct)}
            className="transition-[transform,opacity,background-color,border-color,color,box-shadow] duration-300"
          />
        </svg>
        <div className="dial-screen dial-tabular absolute flex flex-col items-center justify-center px-3 py-1.5">
          <span className="text-lg font-bold tracking-wider">
            {mm}:{ss}
          </span>
        </div>
      </div>

      {/* Preset Bank */}
      <div className="dial-recessed inline-flex p-0.5">
        {PRESETS.map((p) => (
          <button
            key={p.id}
            type="button"
            onClick={() => {
              playSound("detent", 0.6);
              setRunning(false);
              setTotal(p.seconds);
              setRemaining(p.seconds);
            }}
            className={cn(
              "cursor-pointer rounded-[var(--dial-radius-sm)] px-2.5 py-1 font-[family-name:var(--dial-font-mono)] text-[11px] font-semibold",
              total === p.seconds
                ? "bg-[var(--dial-accent)] text-[var(--dial-accent-fg)]"
                : "text-[var(--dial-muted)] hover:text-[var(--dial-fg)]",
            )}
          >
            {p.label}
          </button>
        ))}
      </div>

      {/* Transport Buttons */}
      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={() => {
            playSound(running ? "toggle-off" : "toggle-on");
            setRunning((r) => !r);
          }}
          className="dial-tactile dial-focus-ring inline-flex h-9 cursor-pointer items-center gap-2 rounded-[var(--dial-radius-sm)] bg-[var(--dial-accent)] px-4 font-[family-name:var(--dial-font-mono)] text-xs font-bold text-[var(--dial-accent-fg)]"
        >
          {running ? <PauseIcon size={13} /> : <PlayIcon size={13} />}
          {running ? "PAUSE" : "START"}
        </button>
        <button
          type="button"
          aria-label="Reset timer"
          onClick={() => {
            playSound("click");
            setRunning(false);
            setRemaining(total);
          }}
          className="dial-tactile dial-focus-ring inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-[var(--dial-radius-sm)] border border-[var(--dial-border-strong)] bg-[var(--dial-surface-elevated)] text-[var(--dial-fg)]"
        >
          <RefreshIcon size={14} />
        </button>
      </div>
    </div>
  );
}
