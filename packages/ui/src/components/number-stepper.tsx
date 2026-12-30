/**
 * @registry
 * name="number-stepper"
 * type="ui"
 * title="PrecisionStepper"
 * description="Calibrated numeric hardware stepper (- / tabular-nums value / +) with press-and-hold acceleration, Shift 10x stepping, and Web Audio ticks."
 * dependencies="clsx,tailwind-merge"
 */

import * as React from "react";
import { MinusIcon, PlusIcon } from "../icons/DialIcon";
import { cn } from "../lib/cn";
import { useDial } from "../provider/DialProvider";

export interface PrecisionStepperProps
  extends Omit<React.HTMLAttributes<HTMLDivElement>, "onChange"> {
  value?: number;
  defaultValue?: number;
  min?: number;
  max?: number;
  step?: number;
  /** Decimal digits to display in tabular-nums readout */
  precision?: number;
  /** Optional unit suffix (e.g. "BPM", "Hz", "dB", "%") */
  unit?: string;
  label?: string;
  disabled?: boolean;
  silent?: boolean;
  onValueChange?: (value: number) => void;
}

function clampRound(val: number, min: number, max: number, precision: number): number {
  const clamped = Math.min(max, Math.max(min, val));
  const factor = Math.pow(10, precision);
  return Math.round(clamped * factor) / factor;
}

export function PrecisionStepper({
  value: controlledValue,
  defaultValue = 120,
  min = 0,
  max = 999,
  step = 1,
  precision = 0,
  unit,
  label,
  disabled = false,
  silent = false,
  onValueChange,
  className,
  ...props
}: PrecisionStepperProps) {
  const { playSound } = useDial();
  const [uncontrolled, setUncontrolled] = React.useState(() =>
    clampRound(defaultValue, min, max, precision),
  );
  const current =
    controlledValue !== undefined
      ? clampRound(controlledValue, min, max, precision)
      : uncontrolled;

  const valueRef = React.useRef(current);
  valueRef.current = current;

  const holdTimeoutRef = React.useRef<number | null>(null);
  const holdCountRef = React.useRef(0);

  const stopHold = React.useCallback(() => {
    if (holdTimeoutRef.current !== null && typeof window !== "undefined") {
      window.clearTimeout(holdTimeoutRef.current);
      holdTimeoutRef.current = null;
    }
    holdCountRef.current = 0;
  }, []);

  React.useEffect(() => stopHold, [stopHold]);

  const commit = React.useCallback(
    (nextRaw: number) => {
      const next = clampRound(nextRaw, min, max, precision);
      if (next === valueRef.current) return;
      valueRef.current = next;
      if (controlledValue === undefined) setUncontrolled(next);
      onValueChange?.(next);
      if (!silent) {
        const norm = max > min ? (next - min) / (max - min) : 0.5;
        playSound("tick", norm);
      }
    },
    [controlledValue, max, min, onValueChange, playSound, precision, silent],
  );

  const nudge = React.useCallback(
    (dir: -1 | 1, multiplier = 1) => {
      commit(valueRef.current + dir * step * multiplier);
    },
    [commit, step],
  );

  const startHold = (dir: -1 | 1, shiftKey: boolean) => {
    if (disabled) return;
    stopHold();
    const mult = shiftKey ? 10 : 1;
    nudge(dir, mult);

    if (typeof window === "undefined") return;
    const tick = () => {
      holdCountRef.current += 1;
      nudge(dir, mult);
      const nextDelay = holdCountRef.current > 10 ? 45 : holdCountRef.current > 3 ? 95 : 150;
      holdTimeoutRef.current = window.setTimeout(tick, nextDelay);
    };
    holdTimeoutRef.current = window.setTimeout(tick, 340);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (disabled) return;
    const mult = e.shiftKey ? 10 : 1;
    if (e.key === "ArrowUp" || e.key === "ArrowRight") {
      e.preventDefault();
      nudge(1, mult);
    } else if (e.key === "ArrowDown" || e.key === "ArrowLeft") {
      e.preventDefault();
      nudge(-1, mult);
    } else if (e.key === "Home") {
      e.preventDefault();
      commit(min);
    } else if (e.key === "End") {
      e.preventDefault();
      commit(max);
    }
  };

  const formatted = precision > 0 ? current.toFixed(precision) : String(current);
  const atMin = current <= min;
  const atMax = current >= max;

  return (
    <div className={cn("inline-flex w-fit self-start flex-col gap-1.5 select-none", className)} {...props}>
      {label && <span className="dial-etched">{label}</span>}
      <div
        role="spinbutton"
        tabIndex={disabled ? -1 : 0}
        aria-label={label ?? "Precision numeric stepper"}
        aria-valuemin={min}
        aria-valuemax={max}
        aria-valuenow={current}
        aria-valuetext={unit ? `${formatted} ${unit}` : formatted}
        onKeyDown={handleKeyDown}
        className={cn(
          "dial-recessed dial-focus-ring inline-flex w-fit items-center gap-1 p-1",
          disabled && "pointer-events-none opacity-45",
        )}
      >
        <button
          type="button"
          tabIndex={-1}
          aria-label={`Decrease ${label ?? "value"}`}
          disabled={disabled || atMin}
          onPointerDown={(e) => {
            if (e.button !== 0) return;
            e.preventDefault();
            try { e.currentTarget.setPointerCapture(e.pointerId); } catch {}
            startHold(-1, e.shiftKey);
          }}
          onPointerUp={(e) => {
            try { e.currentTarget.releasePointerCapture(e.pointerId); } catch {}
            stopHold();
          }}
          onPointerCancel={stopHold}
          onClick={(e) => {
            // Support programmatic/keyboard click events when pointerDown didn't run
            if (e.detail === 0) nudge(-1, e.shiftKey ? 10 : 1);
          }}
          className="dial-btn dial-tactile-chip dial-hit-44 inline-flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-[var(--dial-recessed-inner-radius)] border border-[var(--dial-border-strong)] bg-[var(--dial-surface-elevated)] text-[var(--dial-fg)] shadow-[var(--dial-shadow)] disabled:cursor-not-allowed disabled:opacity-40"
          style={{ borderRadius: "var(--dial-recessed-inner-radius)" }}
        >
          <MinusIcon size={14} />
        </button>

        <div className="dial-screen flex h-8 min-w-[84px] items-center justify-center gap-1 px-2.5 text-xs font-bold">
          <span className="dial-tabular">{formatted}</span>
          {unit && (
            <span className="text-[11px] font-medium opacity-75">{unit}</span>
          )}
        </div>

        <button
          type="button"
          tabIndex={-1}
          aria-label={`Increase ${label ?? "value"}`}
          disabled={disabled || atMax}
          onPointerDown={(e) => {
            if (e.button !== 0) return;
            e.preventDefault();
            try { e.currentTarget.setPointerCapture(e.pointerId); } catch {}
            startHold(1, e.shiftKey);
          }}
          onPointerUp={(e) => {
            try { e.currentTarget.releasePointerCapture(e.pointerId); } catch {}
            stopHold();
          }}
          onPointerCancel={stopHold}
          onClick={(e) => {
            if (e.detail === 0) nudge(1, e.shiftKey ? 10 : 1);
          }}
          className="dial-btn dial-tactile-chip dial-hit-44 inline-flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-[var(--dial-recessed-inner-radius)] border border-[var(--dial-border-strong)] bg-[var(--dial-surface-elevated)] text-[var(--dial-fg)] shadow-[var(--dial-shadow)] disabled:cursor-not-allowed disabled:opacity-40"
          style={{ borderRadius: "var(--dial-recessed-inner-radius)" }}
        >
          <PlusIcon size={14} />
        </button>
      </div>
    </div>
  );
}
