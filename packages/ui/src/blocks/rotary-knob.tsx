/**
 * @registry
 * name="rotary-knob"
 * type="block"
 * title="RotaryKnob"
 * description="Tactile machined rotary encoder with stationary top-left studio lighting, conic brushed-metal sheen, calibrated major/minor tick arc, era-adaptive cap geometry, detent stops, Shift fine-tuning, Home/End/PageUp/PageDown, double-click reset, ARIA slider semantics, and Web Audio detent click."
 */

import * as React from "react";
import { cn } from "../lib/cn";
import {
  clamp,
  denormalizeValue,
  normalizeValue,
  snapToDetents,
  snapToStep,
  valueToAngle,
} from "../lib/physics";
import { useDial } from "../provider/DialProvider";

export interface RotaryKnobProps {
  value?: number;
  defaultValue?: number;
  onValueChange?: (value: number) => void;
  min?: number;
  max?: number;
  step?: number;
  /** Number of discrete mechanical detent stops (e.g. 5, 7, 11). Omit for continuous sweep. */
  detents?: number;
  label?: string;
  unit?: string;
  size?: "sm" | "md" | "lg";
  /** Optional Teenage Engineering Field-style color coding */
  color?: "accent" | "accent-2" | "accent-3" | "accent-4";
  /** Format displayed readout value */
  formatValue?: (val: number) => string;
  disabled?: boolean;
  className?: string;
  "aria-label"?: string;
}

const SIZE_MAP = {
  sm: 56,
  md: 74,
  lg: 92,
} as const;

function polarToCartesian(cx: number, cy: number, r: number, angleDeg: number) {
  const rad = ((angleDeg - 90) * Math.PI) / 180;
  return {
    x: cx + r * Math.cos(rad),
    y: cy + r * Math.sin(rad),
  };
}

function describeArc(cx: number, cy: number, r: number, startAngle: number, endAngle: number) {
  const start = polarToCartesian(cx, cy, r, endAngle);
  const end = polarToCartesian(cx, cy, r, startAngle);
  const largeArcFlag = Math.abs(endAngle - startAngle) <= 180 ? "0" : "1";
  return `M ${start.x.toFixed(2)} ${start.y.toFixed(2)} A ${r} ${r} 0 ${largeArcFlag} 0 ${end.x.toFixed(2)} ${end.y.toFixed(2)}`;
}

export function RotaryKnob({
  value: controlledValue,
  defaultValue = 50,
  onValueChange,
  min = 0,
  max = 100,
  step = 1,
  detents,
  label,
  unit = "",
  size = "md",
  color = "accent",
  formatValue,
  disabled = false,
  className,
  "aria-label": ariaLabel,
}: RotaryKnobProps) {
  const { theme, playSound } = useDial();
  const [uncontrolled, setUncontrolled] = React.useState(defaultValue);
  const [dragging, setDragging] = React.useState(false);
  const [fineMode, setFineMode] = React.useState(false);

  const current = clamp(controlledValue ?? uncontrolled, min, max);
  const norm = normalizeValue(current, min, max);
  const angle = valueToAngle(norm, -135, 135);
  const lastSoundBucket = React.useRef<number>(Math.round(norm * (detents ? detents - 1 : 24)));
  const dragStartRef = React.useRef<{ x: number; y: number; value: number } | null>(null);

  const commit = React.useCallback(
    (rawNext: number, fineStep?: number) => {
      const effectiveStep = fineStep ?? step;
      const next =
        detents && fineStep === undefined
          ? snapToDetents(rawNext, min, max, detents)
          : snapToStep(rawNext, min, max, effectiveStep);
      if (next === current) return;

      const nextNorm = normalizeValue(next, min, max);
      const bucketCount = detents ? detents - 1 : 24;
      const bucket = Math.round(nextNorm * bucketCount);
      if (bucket !== lastSoundBucket.current) {
        lastSoundBucket.current = bucket;
        playSound("detent", nextNorm);
      }

      if (controlledValue === undefined) setUncontrolled(next);
      onValueChange?.(next);
    },
    [controlledValue, current, detents, max, min, onValueChange, playSound, step],
  );

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (disabled) return;
    e.preventDefault();
    e.currentTarget.setPointerCapture(e.pointerId);
    e.currentTarget.focus();
    setDragging(true);
    setFineMode(e.shiftKey);
    dragStartRef.current = { x: e.clientX, y: e.clientY, value: current };
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragging || !dragStartRef.current || disabled) return;
    setFineMode(e.shiftKey);
    const dy = dragStartRef.current.y - e.clientY;
    const dx = e.clientX - dragStartRef.current.x;
    const travel = dy + dx * 0.35;
    const sensitivity = e.shiftKey ? 560 : 165;
    const deltaNorm = travel / sensitivity;
    const startNorm = normalizeValue(dragStartRef.current.value, min, max);
    const nextVal = denormalizeValue(startNorm + deltaNorm, min, max);
    const fineStep = e.shiftKey && !detents ? Math.max(step / 5, (max - min) / 500) : undefined;
    commit(nextVal, fineStep);
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragging) return;
    setDragging(false);
    setFineMode(false);
    dragStartRef.current = null;
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
  };

  const handleWheel = (e: React.WheelEvent<HTMLDivElement>) => {
    if (disabled) return;
    e.preventDefault();
    const dir = e.deltaY < 0 ? 1 : -1;
    const fine = e.shiftKey && !detents;
    const inc = detents
      ? (max - min) / (detents - 1)
      : fine
        ? Math.max(step / 5, (max - min) / 400)
        : step * 2;
    commit(current + dir * inc, fine ? inc : undefined);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (disabled) return;
    const bigStep = detents ? (max - min) / (detents - 1) : (max - min) / 10;
    const baseStep = detents ? (max - min) / (detents - 1) : step;
    const fineStep = !detents ? Math.max(step / 5, (max - min) / 400) : baseStep;
    const delta = e.shiftKey ? fineStep : baseStep;
    let next: number | null = null;

    if (e.key === "ArrowUp" || e.key === "ArrowRight") next = current + delta;
    else if (e.key === "ArrowDown" || e.key === "ArrowLeft") next = current - delta;
    else if (e.key === "PageUp") next = current + bigStep;
    else if (e.key === "PageDown") next = current - bigStep;
    else if (e.key === "Home") next = min;
    else if (e.key === "End") next = max;
    else if (e.key === "Backspace" || e.key === "Delete") next = defaultValue;

    if (next !== null) {
      e.preventDefault();
      commit(next, e.shiftKey && !detents ? fineStep : undefined);
    }
  };

  const handleDoubleClick = () => {
    if (disabled) return;
    commit(defaultValue);
    playSound("click");
  };

  const px = SIZE_MAP[size];
  const colorVar =
    color === "accent-2"
      ? "var(--dial-accent-2)"
      : color === "accent-3"
        ? "var(--dial-accent-3)"
        : color === "accent-4"
          ? "var(--dial-accent-4)"
          : "var(--dial-accent)";

  const displayText = formatValue
    ? formatValue(current)
    : `${Number.isInteger(step) && Number.isInteger(current) ? Math.round(current) : current.toFixed(2)}${unit}`;

  const tickCount = detents ?? 15;
  const capSize = Math.round(px * 0.58);

  // Era-distinct physical cap geometry
  const capClip =
    theme === "avionics"
      ? "polygon(28% 0%, 72% 0%, 100% 28%, 100% 72%, 72% 100%, 28% 100%, 0% 72%, 0% 28%)"
      : undefined;

  const isLuminousEra = theme === "oscilloscope" || theme === "eurorack";

  return (
    <div
      className={cn(
        "inline-flex flex-col items-center gap-1.5 select-none",
        disabled && "opacity-45 pointer-events-none",
        className,
      )}
    >
      <div
        role="slider"
        tabIndex={disabled ? -1 : 0}
        aria-label={ariaLabel ?? label ?? "Rotary knob"}
        aria-valuemin={min}
        aria-valuemax={max}
        aria-valuenow={current}
        aria-valuetext={displayText}
        aria-disabled={disabled}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        onWheel={handleWheel}
        onKeyDown={handleKeyDown}
        onDoubleClick={handleDoubleClick}
        title="Drag vertically/diagonally, scroll, or use Arrow/Shift+Arrow/Home/End (double-click to reset)"
        className={cn(
          "dial-focus-ring relative flex items-center justify-center rounded-full touch-none",
          dragging ? "cursor-grabbing" : "cursor-ns-resize",
        )}
        style={{ width: px, height: px }}
      >
        <svg viewBox="0 0 100 100" width={px} height={px} className="overflow-visible">
          {/* Calibrated Vernier scale ticks (major endpoints + center + minor graduations) */}
          {Array.from({ length: tickCount }).map((_, idx) => {
            const tNorm = tickCount > 1 ? idx / (tickCount - 1) : 0;
            const tAngle = valueToAngle(tNorm, -135, 135);
            const isCenter = idx === Math.floor(tickCount / 2);
            const isEndpoint = idx === 0 || idx === tickCount - 1;
            const isMajor = isEndpoint || isCenter || (detents !== undefined && detents <= 11);
            const p1 = polarToCartesian(50, 50, isMajor ? 43 : 45, tAngle);
            const p2 = polarToCartesian(50, 50, isMajor ? 49 : 48, tAngle);
            const active = tNorm <= norm + 0.001;
            return (
              <line
                key={idx}
                x1={p1.x}
                y1={p1.y}
                x2={p2.x}
                y2={p2.y}
                stroke={active ? colorVar : "var(--dial-border-strong)"}
                strokeWidth={isCenter ? 2 : isMajor ? 2 : 1}
                strokeLinecap="round"
                opacity={active ? 1 : 0.52}
              />
            );
          })}

          {/* Track arc */}
          <path
            d={describeArc(50, 50, 38, -135, 135)}
            fill="none"
            stroke="var(--dial-track-bg)"
            strokeWidth="4"
            strokeLinecap="round"
          />

          {/* Active value arc with subtle phosphor/LED halo */}
          {norm > 0.004 && (
            <>
              {(isLuminousEra || dragging) && (
                <path
                  d={describeArc(50, 50, 38, -135, angle)}
                  fill="none"
                  stroke={colorVar}
                  strokeWidth="6"
                  strokeLinecap="round"
                  opacity={dragging ? 0.34 : 0.22}
                />
              )}
              <path
                d={describeArc(50, 50, 38, -135, angle)}
                fill="none"
                stroke={colorVar}
                strokeWidth="4"
                strokeLinecap="round"
              />
            </>
          )}

          {/* Outer recessed shadow well + coaxial machined flange */}
          <circle
            cx="50"
            cy="50"
            r="32.5"
            fill="var(--dial-recessed)"
            stroke="var(--dial-border-strong)"
            strokeWidth="1"
          />
          <circle
            cx="50"
            cy="50"
            r="30"
            fill="var(--dial-surface)"
            stroke="var(--dial-border)"
            strokeWidth="0.9"
          />
          <circle
            cx="50"
            cy="50"
            r="28.5"
            fill="none"
            stroke="var(--dial-bevel-light)"
            strokeWidth="0.9"
            opacity="0.4"
          />
        </svg>

        {/* Stationary coaxial machined knob body: stepped outer skirt + concentric top cap */}
        <div
          aria-hidden="true"
          data-dragging={dragging ? "true" : undefined}
          className={cn(
            "dial-tactile-handle pointer-events-none absolute flex items-center justify-center border border-[var(--dial-knob-ring)]",
            theme === "avionics" ? "rounded-[2px]" : "rounded-full",
            theme === "eurorack" &&
              "ring-1 ring-[var(--dial-border-strong)]/80 ring-offset-1 ring-offset-[var(--dial-recessed)]",
            theme === "oscilloscope" && "ring-1 ring-[var(--dial-accent)]/55",
          )}
          style={{
            width: capSize,
            height: capSize,
            background: "var(--dial-knob-body)",
            clipPath: capClip,
            boxShadow: dragging
              ? `1px 3px 8px rgba(0, 0, 0, 0.32), inset 1px 1.5px 1.5px rgba(255, 255, 255, 0.42), inset -1px -1.5px 2px rgba(0, 0, 0, 0.24), 0 0 0 2px ${colorVar}`
              : "1px 3px 7px rgba(0, 0, 0, 0.26), inset 1px 1.5px 1.5px rgba(255, 255, 255, 0.38), inset -1px -1.5px 2px rgba(0, 0, 0, 0.2)",
          }}
        >
          {/* Subtle stationary conic brushed-metal sheen */}
          <span
            className={cn(
              "pointer-events-none absolute inset-[2px] opacity-30",
              theme === "avionics" ? "rounded-[2px]" : "rounded-full",
            )}
            style={{
              background:
                "conic-gradient(from 315deg, rgba(255,255,255,0.45) 0deg, rgba(255,255,255,0.04) 75deg, rgba(0,0,0,0.16) 150deg, rgba(255,255,255,0.3) 225deg, rgba(0,0,0,0.1) 300deg, rgba(255,255,255,0.45) 360deg)",
            }}
          />

          {/* Coaxial stepped inner cap ring */}
          <span
            className={cn(
              "pointer-events-none absolute inset-[5px] border border-[var(--dial-border-strong)]/45 shadow-[inset_0_1px_1px_rgba(255,255,255,0.35)]",
              theme === "avionics" ? "rounded-[2px]" : "rounded-full",
            )}
          />
          <span
            className={cn(
              "pointer-events-none absolute h-[30%] w-[30%] border border-[var(--dial-border-strong)]/35 bg-[var(--dial-surface)]/40",
              theme === "avionics" ? "rounded-[1px]" : "rounded-full",
            )}
          />

          {/* Independent rotating indicator flute / Braun pip */}
          <span
            className="pointer-events-none absolute inset-0 flex items-start justify-center"
            style={{ transform: `rotate(${angle}deg)` }}
          >
            {theme === "rams" ? (
              <span
                className="mt-1.5 h-2 w-2 rounded-full shadow-[inset_0_1px_1px_rgba(0,0,0,0.4)]"
                style={{
                  backgroundColor: color === "accent" ? "var(--dial-knob-pointer)" : colorVar,
                }}
              />
            ) : (
              <span
                className="mt-1.5 h-[30%] w-[2.5px] rounded-full"
                style={{
                  backgroundColor: color === "accent" ? "var(--dial-knob-pointer)" : colorVar,
                }}
              />
            )}
          </span>
        </div>
      </div>

      {label && (
        <span className="dial-etched max-w-[96px] truncate text-center leading-tight">
          {label}
        </span>
      )}
      <span className="font-[family-name:var(--dial-font-mono)] text-[11px] font-semibold text-[var(--dial-fg)] dial-tabular">
        {dragging && fineMode ? `${displayText} · FINE` : displayText}
      </span>
    </div>
  );
}
