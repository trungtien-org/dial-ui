/**
 * @registry
 * name="detent-fader"
 * type="block"
 * title="DetentFader"
 * description="Vertical studio console fader with era-adaptive machined cap, magnetic center detent snap, Shift+Arrow fine-tuning, Home/End/PageUp/PageDown, double-click reset, calibrated dB scale, and Web Audio detent feedback."
 */

import * as React from "react";
import { cn } from "../lib/cn";
import { clamp, denormalizeValue, normalizeValue, snapToStep } from "../lib/physics";
import { useDial } from "../provider/DialProvider";

export interface DetentFaderProps {
  value?: number;
  defaultValue?: number;
  onValueChange?: (value: number) => void;
  min?: number;
  max?: number;
  step?: number;
  /** Optional magnetic center detent value (e.g. 0 dB) */
  detentValue?: number;
  label?: string;
  unit?: string;
  height?: number;
  formatValue?: (val: number) => string;
  color?: "accent" | "accent-2" | "accent-3" | "accent-4";
  disabled?: boolean;
  className?: string;
}

export function DetentFader({
  value: controlledValue,
  defaultValue = 75,
  onValueChange,
  min = 0,
  max = 100,
  step = 1,
  detentValue,
  label,
  unit = "",
  height = 160,
  formatValue,
  color = "accent",
  disabled = false,
  className,
}: DetentFaderProps) {
  const { theme, playSound } = useDial();
  const [uncontrolled, setUncontrolled] = React.useState(defaultValue);
  const trackRef = React.useRef<HTMLDivElement | null>(null);
  const lastBucketRef = React.useRef<number>(-1);
  const dragFineRef = React.useRef<{ startY: number; startVal: number } | null>(null);

  const current = clamp(controlledValue ?? uncontrolled, min, max);
  const norm = normalizeValue(current, min, max);

  const commit = React.useCallback(
    (rawNext: number, fineStep?: number) => {
      const effectiveStep = fineStep ?? step;
      let next = snapToStep(rawNext, min, max, effectiveStep);
      if (detentValue !== undefined && fineStep === undefined) {
        const snapBand = (max - min) * 0.035;
        if (Math.abs(next - detentValue) <= snapBand) {
          next = detentValue;
        }
      }
      if (next === current) return;

      const nextNorm = normalizeValue(next, min, max);
      const bucket = Math.round(nextNorm * 16);
      if (bucket !== lastBucketRef.current || next === detentValue) {
        lastBucketRef.current = bucket;
        playSound("detent", nextNorm);
      }

      if (controlledValue === undefined) setUncontrolled(next);
      onValueChange?.(next);
    },
    [controlledValue, current, detentValue, max, min, onValueChange, playSound, step],
  );

  const updateFromClientY = (clientY: number, shiftKey = false) => {
    const el = trackRef.current;
    if (!el) return;
    if (shiftKey && dragFineRef.current) {
      const dy = dragFineRef.current.startY - clientY;
      const startNorm = normalizeValue(dragFineRef.current.startVal, min, max);
      const fineStep = Math.max(step / 5, (max - min) / 400);
      commit(denormalizeValue(startNorm + dy / 540, min, max), fineStep);
      return;
    }
    const rect = el.getBoundingClientRect();
    const rawNorm = 1 - (clientY - rect.top) / Math.max(1, rect.height);
    commit(denormalizeValue(rawNorm, min, max));
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (disabled) return;
    e.preventDefault();
    e.currentTarget.setPointerCapture(e.pointerId);
    e.currentTarget.focus();
    dragFineRef.current = { startY: e.clientY, startVal: current };
    updateFromClientY(e.clientY, e.shiftKey);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (disabled || !e.currentTarget.hasPointerCapture(e.pointerId)) return;
    updateFromClientY(e.clientY, e.shiftKey);
  };

  const handlePointerUp = () => {
    dragFineRef.current = null;
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (disabled) return;
    const big = (max - min) / 10;
    const fineStep = Math.max(step / 5, (max - min) / 400);
    const delta = e.shiftKey ? fineStep : step;
    let next: number | null = null;
    if (e.key === "ArrowUp" || e.key === "ArrowRight") next = current + delta;
    else if (e.key === "ArrowDown" || e.key === "ArrowLeft") next = current - delta;
    else if (e.key === "PageUp") next = current + big;
    else if (e.key === "PageDown") next = current - big;
    else if (e.key === "Home") next = min;
    else if (e.key === "End") next = max;
    else if (e.key === "Backspace" || e.key === "Delete") next = detentValue ?? defaultValue;

    if (next !== null) {
      e.preventDefault();
      commit(next, e.shiftKey ? fineStep : undefined);
    }
  };

  const colorVar =
    color === "accent-2"
      ? "var(--dial-accent-2)"
      : color === "accent-3"
        ? "var(--dial-accent-3)"
        : color === "accent-4"
          ? "var(--dial-accent-4)"
          : "var(--dial-accent)";

  const readout = formatValue
    ? formatValue(current)
    : `${Number.isInteger(step) && Number.isInteger(current) ? Math.round(current) : current.toFixed(1)}${unit}`;

  const detentNorm =
    detentValue !== undefined ? normalizeValue(detentValue, min, max) : null;

  const capRadiusClass =
    theme === "rams"
      ? "rounded-full"
      : theme === "avionics"
        ? "rounded-none"
        : theme === "oscilloscope"
          ? "rounded-[8px]"
          : "rounded-[3px]";

  return (
    <div
      className={cn(
        "inline-flex flex-col items-center gap-2 select-none",
        disabled && "opacity-45 pointer-events-none",
        className,
      )}
    >
      <span className="font-[family-name:var(--dial-font-mono)] text-[11px] font-semibold text-[var(--dial-fg)] dial-tabular">
        {readout}
      </span>

      <div className="flex items-center gap-2">
        {/* Calibrated left tick scale */}
        <div
          aria-hidden="true"
          className="flex flex-col justify-between"
          style={{ height }}
        >
          {Array.from({ length: 11 }).map((_, idx) => (
            <span
              key={idx}
              className={cn(
                "block h-px bg-[var(--dial-border-strong)]",
                idx % 5 === 0 ? "w-2.5 opacity-90" : "w-1.5 opacity-50",
              )}
            />
          ))}
        </div>

        {/* Slotted fader track */}
        <div
          ref={trackRef}
          role="slider"
          tabIndex={disabled ? -1 : 0}
          aria-label={label ?? "Detent fader"}
          aria-orientation="vertical"
          aria-valuemin={min}
          aria-valuemax={max}
          aria-valuenow={current}
          aria-valuetext={readout}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
          onKeyDown={handleKeyDown}
          onDoubleClick={() => {
            commit(detentValue ?? defaultValue);
            playSound("click");
          }}
          title="Drag vertically or use Arrow/Shift+Arrow/Home/End (double-click to reset)"
          className="dial-focus-ring relative flex w-10 cursor-ns-resize items-center justify-center touch-none"
          style={{ height }}
        >
          {/* Recessed slot channel */}
          <div className="dial-recessed relative h-full w-2.5 overflow-hidden rounded-full">
            <div
              className="absolute right-0 bottom-0 left-0 rounded-full transition-[height] duration-75"
              style={{
                height: `${norm * 100}%`,
                backgroundColor: colorVar,
              }}
            />
          </div>

          {/* Center detent notch marker */}
          {detentNorm !== null && (
            <span
              aria-hidden="true"
              className="pointer-events-none absolute right-0 left-0 h-px bg-[var(--dial-accent)]/70"
              style={{ bottom: `${detentNorm * 100}%` }}
            />
          )}

          {/* Era-adaptive machined console fader cap */}
          <div
            aria-hidden="true"
            className={cn(
              "pointer-events-none absolute left-1/2 flex h-7 w-9 -translate-x-1/2 translate-y-1/2 flex-col items-center justify-center gap-0.5 border border-[var(--dial-border-strong)] bg-[var(--dial-surface-elevated)] shadow-[0_3px_8px_rgba(0,0,0,0.32),inset_0_1px_0_var(--dial-bevel-light)]",
              capRadiusClass,
            )}
            style={{
              bottom: `${norm * 100}%`,
              clipPath:
                theme === "avionics"
                  ? "polygon(4px 0, 100% 0, 100% calc(100% - 4px), calc(100% - 4px) 100%, 0 100%, 0 4px)"
                  : undefined,
            }}
          >
            <span className="h-px w-5 bg-[var(--dial-border-strong)]/60" />
            <span className="h-[2px] w-6 rounded-full" style={{ backgroundColor: colorVar }} />
            <span className="h-px w-5 bg-[var(--dial-border-strong)]/60" />
          </div>
        </div>

        {/* Right tick scale */}
        <div
          aria-hidden="true"
          className="flex flex-col justify-between"
          style={{ height }}
        >
          {Array.from({ length: 11 }).map((_, idx) => (
            <span
              key={idx}
              className={cn(
                "block h-px bg-[var(--dial-border-strong)]",
                idx % 5 === 0 ? "w-2.5 opacity-90" : "w-1.5 opacity-50",
              )}
            />
          ))}
        </div>
      </div>

      {label && <span className="dial-etched text-center">{label}</span>}
    </div>
  );
}
