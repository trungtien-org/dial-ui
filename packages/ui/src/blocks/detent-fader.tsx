/**
 * @registry
 * name="detent-fader"
 * type="block"
 * title="DetentFader"
 * description="Vertical studio console fader with sculpted dual-bevel concave cap, magnetic center detent snap, mouse-wheel & Shift fine-tuning, Home/End/PageUp/PageDown, double-click reset, calibrated dB scale, and Web Audio detent feedback."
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
  const [dragging, setDragging] = React.useState(false);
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
    setDragging(true);
    dragFineRef.current = { startY: e.clientY, startVal: current };
    updateFromClientY(e.clientY, e.shiftKey);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (disabled || !e.currentTarget.hasPointerCapture(e.pointerId)) return;
    updateFromClientY(e.clientY, e.shiftKey);
  };

  const handlePointerUp = () => {
    setDragging(false);
    dragFineRef.current = null;
  };

  const handleWheel = (e: React.WheelEvent<HTMLDivElement>) => {
    if (disabled) return;
    e.preventDefault();
    const dir = e.deltaY < 0 ? 1 : -1;
    const fineStep = Math.max(step / 5, (max - min) / 400);
    const inc = e.shiftKey ? fineStep : step * 2;
    commit(current + dir * inc, e.shiftKey ? fineStep : undefined);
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
  const atDetent = detentValue !== undefined && Math.abs(current - detentValue) < 1e-6;

  const capRadiusClass =
    theme === "rams"
      ? "rounded-full"
      : theme === "avionics"
        ? "rounded-none"
        : theme === "oscilloscope"
          ? "rounded-[8px]"
          : "rounded-[3px]";

  const renderScaleTicks = (side: "left" | "right") => (
    <div
      aria-hidden="true"
      className={cn(
        "relative flex flex-col justify-between",
        side === "left" ? "items-end" : "items-start",
      )}
      style={{ height }}
    >
      {Array.from({ length: 13 }).map((_, idx) => {
        const isMajor = idx === 0 || idx === 6 || idx === 12;
        const isMid = idx % 3 === 0 && !isMajor;
        return (
          <span
            key={idx}
            className={cn(
              "block bg-[var(--dial-border-strong)]",
              isMajor ? "h-[2px] w-3 opacity-90" : isMid ? "h-px w-2 opacity-65" : "h-px w-1 opacity-40",
            )}
          />
        );
      })}
      {detentNorm !== null && (
        <span
          className="pointer-events-none absolute h-[2px] w-3.5 rounded-full"
          style={{
            bottom: `${detentNorm * 100}%`,
            backgroundColor: atDetent ? colorVar : "var(--dial-accent)",
            opacity: atDetent ? 1 : 0.72,
          }}
        />
      )}
    </div>
  );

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
        {renderScaleTicks("left")}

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
          onWheel={handleWheel}
          onKeyDown={handleKeyDown}
          onDoubleClick={() => {
            commit(detentValue ?? defaultValue);
            playSound("click");
          }}
          title="Drag vertically, scroll wheel, or use Arrow/Shift+Arrow/Home/End (double-click to reset)"
          className={cn(
            "dial-focus-ring relative flex w-10 items-center justify-center touch-none",
            dragging ? "cursor-grabbing" : "cursor-ns-resize",
          )}
          style={{ height }}
        >
          {/* Deep recessed slot channel with subtle metallic inner lip */}
          <div className="dial-recessed relative h-full w-3 overflow-hidden rounded-full border border-[var(--dial-border-strong)]/60 shadow-[inset_0_2px_6px_rgba(0,0,0,0.42)]">
            <span
              aria-hidden="true"
              className="pointer-events-none absolute inset-y-1 left-1/2 w-px -translate-x-1/2 bg-black/30"
            />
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
              className="pointer-events-none absolute right-0 left-0 h-[2px] opacity-80"
              style={{
                bottom: `${detentNorm * 100}%`,
                backgroundColor: atDetent ? colorVar : "var(--dial-accent)",
              }}
            />
          )}

          {/* Sculpted era-adaptive dual-bevel concave studio console fader cap */}
          <div
            aria-hidden="true"
            className={cn(
              "pointer-events-none absolute left-1/2 flex h-7 w-9 -translate-x-1/2 translate-y-1/2 flex-col items-center justify-between overflow-hidden border border-[var(--dial-border-strong)] bg-[var(--dial-surface-elevated)] py-1 transition-[transform,box-shadow] duration-150",
              dragging && "scale-[0.9]",
              capRadiusClass,
            )}
            style={{
              bottom: `${norm * 100}%`,
              backgroundImage:
                "linear-gradient(180deg, rgba(255,255,255,0.34) 0%, rgba(0,0,0,0.12) 44%, rgba(0,0,0,0.22) 50%, rgba(255,255,255,0.16) 58%, rgba(0,0,0,0.18) 100%)",
              boxShadow: dragging
                ? `0 6px 12px rgba(0,0,0,0.42), inset 0 1px 0 var(--dial-bevel-light), 0 0 0 1px ${colorVar}`
                : "0 4px 9px rgba(0,0,0,0.36), inset 0 1px 0 var(--dial-bevel-light), inset 0 -1px 0 rgba(0,0,0,0.25)",
              clipPath:
                theme === "avionics"
                  ? "polygon(4px 0, 100% 0, 100% calc(100% - 4px), calc(100% - 4px) 100%, 0 100%, 0 4px)"
                  : undefined,
            }}
          >
            <span className="h-px w-6 bg-[var(--dial-border-strong)]/55" />
            <span
              className="h-[2px] w-7 rounded-full shadow-[0_0_4px_rgba(0,0,0,0.35)]"
              style={{ backgroundColor: colorVar }}
            />
            <span className="h-px w-6 bg-[var(--dial-border-strong)]/55" />
          </div>
        </div>

        {renderScaleTicks("right")}
      </div>

      {label && <span className="dial-etched text-center">{label}</span>}
    </div>
  );
}
