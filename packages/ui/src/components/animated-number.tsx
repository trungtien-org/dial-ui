/**
 * @registry
 * name="animated-number"
 * type="ui"
 * title="AnimatedNumber & Countdown"
 * description="Smooth mechanical/OLED tabular number interpolator and 4-cell calibrated instrument countdown timer."
 * dependencies="clsx,tailwind-merge"
 */

import * as React from "react";
import { cn } from "../lib/cn";
import { useDial } from "../provider/DialProvider";

export interface AnimatedNumberProps extends React.HTMLAttributes<HTMLSpanElement> {
  value: number;
  decimals?: number;
  prefix?: string;
  suffix?: string;
  durationMs?: number;
  screen?: boolean;
}

export function AnimatedNumber({
  value,
  decimals = 0,
  prefix = "",
  suffix = "",
  durationMs = 420,
  screen = false,
  className,
  ...props
}: AnimatedNumberProps) {
  const { reducedMotion } = useDial();
  const [display, setDisplay] = React.useState(value);
  const fromRef = React.useRef(value);

  React.useEffect(() => {
    if (reducedMotion || durationMs <= 0) {
      fromRef.current = value;
      setDisplay(value);
      return;
    }

    const startVal = fromRef.current;
    const delta = value - startVal;
    if (Math.abs(delta) < 1e-6) return;

    const start = performance.now();
    let raf = 0;

    const step = (now: number) => {
      const t = Math.min(1, (now - start) / durationMs);
      const eased = 1 - Math.pow(1 - t, 3);
      const next = startVal + delta * eased;
      setDisplay(next);
      if (t < 1) {
        raf = requestAnimationFrame(step);
      } else {
        fromRef.current = value;
      }
    };

    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [value, durationMs, reducedMotion]);

  const formatted = display.toLocaleString(undefined, {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  });

  return (
    <span
      className={cn(
        "dial-tabular inline-flex items-baseline gap-0.5 font-[family-name:var(--dial-font-mono)] font-semibold",
        screen && "dial-screen px-2.5 py-1 text-[var(--dial-screen-fg)]",
        className,
      )}
      {...props}
    >
      {prefix && <span className="text-[0.8em] opacity-70">{prefix}</span>}
      <span>{formatted}</span>
      {suffix && <span className="text-[0.72em] opacity-70">{suffix}</span>}
    </span>
  );
}

export interface CountdownProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Target timestamp (ms) or seconds remaining */
  targetSeconds?: number;
  labels?: { days: string; hours: string; minutes: string; seconds: string };
  onComplete?: () => void;
  size?: "sm" | "md";
}

export function Countdown({
  targetSeconds = 93784,
  labels = { days: "DAYS", hours: "HRS", minutes: "MIN", seconds: "SEC" },
  onComplete,
  size = "md",
  className,
  ...props
}: CountdownProps) {
  const [remaining, setRemaining] = React.useState(Math.max(0, Math.floor(targetSeconds)));

  React.useEffect(() => {
    setRemaining(Math.max(0, Math.floor(targetSeconds)));
  }, [targetSeconds]);

  React.useEffect(() => {
    if (remaining <= 0) return;
    const id = window.setInterval(() => {
      setRemaining((prev) => {
        if (prev <= 1) {
          onComplete?.();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [remaining > 0, onComplete]);

  const days = Math.floor(remaining / 86400);
  const hours = Math.floor((remaining % 86400) / 3600);
  const minutes = Math.floor((remaining % 3600) / 60);
  const seconds = remaining % 60;

  const cells = [
    { val: String(days).padStart(2, "0"), label: labels.days },
    { val: String(hours).padStart(2, "0"), label: labels.hours },
    { val: String(minutes).padStart(2, "0"), label: labels.minutes },
    { val: String(seconds).padStart(2, "0"), label: labels.seconds },
  ];

  return (
    <div
      role="timer"
      aria-live="off"
      className={cn("inline-flex items-center gap-2", className)}
      {...props}
    >
      {cells.map((cell, i) => (
        <React.Fragment key={cell.label}>
          <div className="flex flex-col items-center gap-1">
            <div
              className={cn(
                "dial-screen dial-tabular flex items-center justify-center font-bold tracking-wider",
                size === "sm" ? "h-9 min-w-[40px] px-2 text-base" : "h-12 min-w-[54px] px-2.5 text-xl",
              )}
            >
              {cell.val}
            </div>
            <span className="dial-etched text-[11px]">{cell.label}</span>
          </div>
          {i < cells.length - 1 && (
            <span className="mb-4 font-[family-name:var(--dial-font-mono)] text-sm font-bold text-[var(--dial-muted)]">
              :
            </span>
          )}
        </React.Fragment>
      ))}
    </div>
  );
}
