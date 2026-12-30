/**
 * @registry
 * name="rating"
 * type="ui"
 * title="SignalRating"
 * description="1-to-5 LED/dB hardware signal level rating selector with arrow-key navigation, hover preview, tabular readout, and Web Audio detent."
 * dependencies="clsx,tailwind-merge"
 */

import * as React from "react";
import { cn } from "../lib/cn";
import { useDial } from "../provider/DialProvider";

export interface SignalRatingProps
  extends Omit<React.HTMLAttributes<HTMLDivElement>, "onChange"> {
  value?: number;
  defaultValue?: number;
  max?: number;
  onValueChange?: (value: number) => void;
  label?: string;
  /** Optional scale labels per bar (defaults to dB calibration marks) */
  scaleLabels?: readonly string[];
  readOnly?: boolean;
  silent?: boolean;
}

const DEFAULT_DB_LABELS = ["-12 dB", "-6 dB", "-3 dB", "0 dB", "+3 dB"] as const;

export function SignalRating({
  value: controlledValue,
  defaultValue = 4,
  max = 5,
  onValueChange,
  label = "Signal rating",
  scaleLabels = DEFAULT_DB_LABELS,
  readOnly = false,
  silent = false,
  className,
  ...props
}: SignalRatingProps) {
  const { playSound } = useDial();
  const safeMax = Math.max(2, Math.min(10, Math.round(max)));
  const [uncontrolled, setUncontrolled] = React.useState(() =>
    Math.min(safeMax, Math.max(0, defaultValue)),
  );
  const current =
    controlledValue !== undefined
      ? Math.min(safeMax, Math.max(0, controlledValue))
      : uncontrolled;

  const [hovered, setHovered] = React.useState<number | null>(null);
  const itemRefs = React.useRef<Array<HTMLButtonElement | null>>([]);
  const displayLevel = hovered ?? current;

  const selectLevel = (next: number) => {
    if (readOnly) return;
    const clamped = Math.min(safeMax, Math.max(1, next));
    if (controlledValue === undefined) setUncontrolled(clamped);
    onValueChange?.(clamped);
    if (!silent) playSound("detent", clamped / safeMax);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLButtonElement>, level: number) => {
    if (readOnly) return;
    let next: number | null = null;
    if (e.key === "ArrowRight" || e.key === "ArrowUp") {
      next = Math.min(safeMax, level + 1);
    } else if (e.key === "ArrowLeft" || e.key === "ArrowDown") {
      next = Math.max(1, level - 1);
    } else if (e.key === "Home") {
      next = 1;
    } else if (e.key === "End") {
      next = safeMax;
    }
    if (next !== null) {
      e.preventDefault();
      selectLevel(next);
      itemRefs.current[next - 1]?.focus();
    }
  };

  const readoutMark =
    displayLevel > 0 ? (scaleLabels[displayLevel - 1] ?? `LVL ${displayLevel}`) : "MUTE";

  return (
    <div className={cn("inline-flex flex-col gap-1.5 select-none", className)} {...props}>
      <div className="flex items-center justify-between gap-3">
        {label && <span className="dial-etched">{label}</span>}
        <span className="dial-tabular font-[family-name:var(--dial-font-mono)] text-[11px] font-bold text-[var(--dial-fg)]">
          {displayLevel}/{safeMax} · {readoutMark}
        </span>
      </div>

      <div
        role="radiogroup"
        aria-label={label}
        onPointerLeave={(e) => {
          if (e.pointerType !== "touch") setHovered(null);
        }}
        className="dial-recessed inline-flex items-end gap-1 p-1"
      >
        {Array.from({ length: safeMax }).map((_, idx) => {
          const level = idx + 1;
          const active = level <= displayLevel;
          const selected = level === current;
          const ratio = level / safeMax;
          const barColor =
            ratio > 0.85
              ? "bg-[var(--dial-danger)] border-[var(--dial-danger)]"
              : ratio > 0.65
                ? "bg-[var(--dial-warning)] border-[var(--dial-warning)]"
                : "bg-[var(--dial-success)] border-[var(--dial-success)]";

          // Progressive stepped LED column height (whole pixels on 4px scale: 8, 12, 16, 20, 24)
          const heightPx = 8 + idx * 4;

          return (
            <button
              key={level}
              ref={(el) => {
                itemRefs.current[idx] = el;
              }}
              type="button"
              role="radio"
              aria-checked={selected}
              aria-label={`${level} of ${safeMax} (${scaleLabels[idx] ?? `Level ${level}`})`}
              tabIndex={selected || (current === 0 && idx === 0) ? 0 : -1}
              disabled={readOnly}
              onPointerEnter={(e) => {
                if (!readOnly && e.pointerType !== "touch") setHovered(level);
              }}
              onClick={() => selectLevel(level)}
              onKeyDown={(e) => handleKeyDown(e, level)}
              className="dial-tactile-chip dial-focus-ring flex h-8 w-7 cursor-pointer items-end justify-center rounded-[var(--dial-recessed-inner-radius)] p-1 disabled:cursor-default"
            >
              <span
                aria-hidden="true"
                className={cn(
                  "block w-full rounded-[2px] border transition-[background-color,border-color,opacity] duration-150",
                  active
                    ? barColor
                    : "border-[var(--dial-border-strong)] bg-[var(--dial-surface)] opacity-45",
                )}
                style={{ height: `${Math.min(24, heightPx)}px` }}
              />
            </button>
          );
        })}
      </div>
    </div>
  );
}
