/**
 * @registry
 * name="xy-pad"
 * type="block"
 * title="XYPad"
 * description="Tactile 2D vector modulation pad with pointer-capture drag, phosphor crosshair trail, optional spring-return, axis locking, keyboard arrows with Shift fine-tuning, and Web Audio feedback."
 */

import * as React from "react";
import { LockIcon, RefreshIcon, UnlockIcon } from "../icons/DialIcon";
import { cn } from "../lib/cn";
import { clamp, snapToStep } from "../lib/physics";
import { useDial } from "../provider/DialProvider";

export interface XYPoint {
  x: number;
  y: number;
}

export interface XYPadProps {
  /** Controlled 2D coordinates */
  value?: XYPoint;
  /** Initial uncontrolled 2D coordinates */
  defaultValue?: XYPoint;
  /** Callback fired when X or Y changes */
  onValueChange?: (next: XYPoint) => void;
  /** Minimum X value (default 0) */
  minX?: number;
  /** Maximum X value (default 100) */
  maxX?: number;
  /** Minimum Y value (default 0) */
  minY?: number;
  /** Maximum Y value (default 100) */
  maxY?: number;
  /** Step increment for snapping and keyboard nudges (default 1) */
  step?: number;
  /** Panel heading label */
  label?: string;
  /** Label for horizontal X axis */
  xLabel?: string;
  /** Label for vertical Y axis */
  yLabel?: string;
  /** Optional unit suffix for X readout */
  xUnit?: string;
  /** Optional unit suffix for Y readout */
  yUnit?: string;
  /** Return smoothly to center on pointer release */
  springReturn?: boolean;
  /** Surface height in pixels (default 196) */
  height?: number;
  /** Disable interaction */
  disabled?: boolean;
  className?: string;
}

type AxisLock = "free" | "x" | "y";

export function XYPad({
  value: controlledValue,
  defaultValue,
  onValueChange,
  minX = 0,
  maxX = 100,
  minY = 0,
  maxY = 100,
  step = 1,
  label = "XY VECTOR PAD",
  xLabel = "CUTOFF",
  yLabel = "RESO",
  xUnit = "%",
  yUnit = "%",
  springReturn = false,
  height = 196,
  disabled = false,
  className,
}: XYPadProps) {
  const { playSound, reducedMotion } = useDial();
  const centerPoint = React.useMemo<XYPoint>(
    () => ({
      x: snapToStep((minX + maxX) / 2, minX, maxX, step),
      y: snapToStep((minY + maxY) / 2, minY, maxY, step),
    }),
    [maxX, maxY, minX, minY, step],
  );

  const [uncontrolled, setUncontrolled] = React.useState<XYPoint>(
    defaultValue ?? centerPoint,
  );
  const [dragging, setDragging] = React.useState(false);
  const [axisLock, setAxisLock] = React.useState<AxisLock>("free");
  const [trail, setTrail] = React.useState<Array<{ nx: number; ny: number }>>([]);
  const padRef = React.useRef<HTMLDivElement | null>(null);
  const lastSoundBucket = React.useRef<string>("");

  const current: XYPoint = {
    x: clamp(controlledValue?.x ?? uncontrolled.x, minX, maxX),
    y: clamp(controlledValue?.y ?? uncontrolled.y, minY, maxY),
  };

  const normX = maxX === minX ? 0.5 : (current.x - minX) / (maxX - minX);
  const normY = maxY === minY ? 0.5 : (current.y - minY) / (maxY - minY);

  const commit = React.useCallback(
    (rawX: number | null, rawY: number | null, fineStep?: number) => {
      const s = fineStep ?? step;
      const next: XYPoint = {
        x:
          rawX === null || !Number.isFinite(rawX) || axisLock === "y"
            ? current.x
            : snapToStep(rawX, minX, maxX, s),
        y:
          rawY === null || !Number.isFinite(rawY) || axisLock === "x"
            ? current.y
            : snapToStep(rawY, minY, maxY, s),
      };
      if (next.x === current.x && next.y === current.y) return;

      const nx = maxX === minX ? 0.5 : (next.x - minX) / (maxX - minX);
      const ny = maxY === minY ? 0.5 : (next.y - minY) / (maxY - minY);
      const bucket = `${Math.round(nx * 10)}:${Math.round(ny * 10)}`;
      if (bucket !== lastSoundBucket.current) {
        lastSoundBucket.current = bucket;
        playSound("detent", (nx + ny) / 2);
      }

      if (!reducedMotion) {
        setTrail((prev) => [...prev.slice(-14), { nx, ny }]);
      }

      if (controlledValue === undefined) setUncontrolled(next);
      onValueChange?.(next);
    },
    [axisLock, controlledValue, current.x, current.y, maxX, maxY, minX, minY, onValueChange, playSound, reducedMotion, step],
  );

  const updateFromClient = (clientX: number, clientY: number, shiftKey: boolean) => {
    if (!Number.isFinite(clientX) || !Number.isFinite(clientY)) return;
    const rect = padRef.current?.getBoundingClientRect();
    if (!rect || rect.width <= 0 || rect.height <= 0) return;
    const nx = clamp((clientX - rect.left) / rect.width, 0, 1);
    const ny = clamp(1 - (clientY - rect.top) / rect.height, 0, 1);
    const rawX = minX + nx * (maxX - minX);
    const rawY = minY + ny * (maxY - minY);
    commit(rawX, rawY, shiftKey ? Math.max(0.1, step / 5) : step);
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (disabled) return;
    e.preventDefault();
    e.currentTarget.setPointerCapture(e.pointerId);
    e.currentTarget.focus();
    setDragging(true);
    updateFromClient(e.clientX, e.clientY, e.shiftKey);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragging || disabled) return;
    updateFromClient(e.clientX, e.clientY, e.shiftKey);
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.currentTarget.hasPointerCapture?.(e.pointerId)) {
      try {
        e.currentTarget.releasePointerCapture(e.pointerId);
      } catch {
        // ignore if capture already released by browser
      }
    }
    if (!dragging) return;
    setDragging(false);
    if (springReturn && !disabled) {
      if (controlledValue === undefined) setUncontrolled(centerPoint);
      onValueChange?.(centerPoint);
      setTrail([]);
      playSound("click");
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (disabled) return;
    const delta = e.shiftKey ? Math.max(0.1, step / 2) : step * 5;
    switch (e.key) {
      case "ArrowRight":
        e.preventDefault();
        commit(current.x + delta, null, e.shiftKey ? Math.max(0.1, step / 2) : step);
        break;
      case "ArrowLeft":
        e.preventDefault();
        commit(current.x - delta, null, e.shiftKey ? Math.max(0.1, step / 2) : step);
        break;
      case "ArrowUp":
        e.preventDefault();
        commit(null, current.y + delta, e.shiftKey ? Math.max(0.1, step / 2) : step);
        break;
      case "ArrowDown":
        e.preventDefault();
        commit(null, current.y - delta, e.shiftKey ? Math.max(0.1, step / 2) : step);
        break;
      case "Home":
        e.preventDefault();
        if (controlledValue === undefined) setUncontrolled(centerPoint);
        onValueChange?.(centerPoint);
        setTrail([]);
        playSound("click");
        break;
      default:
        break;
    }
  };

  const cycleAxisLock = () => {
    if (disabled) return;
    playSound("click");
    setAxisLock((prev) => (prev === "free" ? "x" : prev === "x" ? "y" : "free"));
  };

  const resetCenter = () => {
    if (disabled) return;
    playSound("click");
    if (controlledValue === undefined) setUncontrolled(centerPoint);
    onValueChange?.(centerPoint);
    setTrail([]);
  };

  const trailPoints = trail
    .map((pt) => `${(pt.nx * 100).toFixed(1)},${((1 - pt.ny) * 100).toFixed(1)}`)
    .join(" ");

  const px = normX * 100;
  const py = (1 - normY) * 100;

  return (
    <div
      className={cn(
        "dial-panel flex flex-col gap-2.5 p-3.5",
        disabled && "opacity-55",
        className,
      )}
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="dial-etched">{label}</span>
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            disabled={disabled}
            onClick={cycleAxisLock}
            aria-label={`Axis lock: ${axisLock}`}
            className={cn(
              "dial-btn dial-hit-44 dial-focus-ring inline-flex h-8 cursor-pointer items-center gap-1 border px-2.5 font-[family-name:var(--dial-font-mono)] text-[11px] font-semibold uppercase",
              axisLock === "free"
                ? "border-[var(--dial-border)] bg-[var(--dial-recessed)] text-[var(--dial-muted)]"
                : "border-[var(--dial-accent)] bg-[var(--dial-accent)] text-[var(--dial-accent-fg)]",
            )}
          >
            {axisLock === "free" ? <UnlockIcon size={12} /> : <LockIcon size={12} />}
            <span>{axisLock === "free" ? "XY" : `${axisLock.toUpperCase()} ONLY`}</span>
          </button>
          <button
            type="button"
            disabled={disabled}
            onClick={resetCenter}
            aria-label="Center XY pad"
            className="dial-btn dial-hit-44 dial-focus-ring inline-flex h-8 w-8 cursor-pointer items-center justify-center border border-[var(--dial-border)] bg-[var(--dial-recessed)] text-[var(--dial-muted)] hover:text-[var(--dial-fg)]"
          >
            <RefreshIcon size={12} />
          </button>
        </div>
      </div>

      {/* 2D Vector Modulation Surface */}
      <div
        ref={padRef}
        role="application"
        tabIndex={disabled ? -1 : 0}
        aria-label={`${label}: ${xLabel} ${current.x}${xUnit}, ${yLabel} ${current.y}${yUnit}`}
        aria-disabled={disabled || undefined}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        onDoubleClick={resetCenter}
        onKeyDown={handleKeyDown}
        style={{ height }}
        className={cn(
          "dial-screen dial-focus-ring relative w-full select-none overflow-hidden touch-none",
          disabled ? "cursor-not-allowed" : dragging ? "cursor-grabbing" : "cursor-crosshair",
        )}
      >
        <svg
          aria-hidden="true"
          viewBox="0 0 100 100"
          preserveAspectRatio="none"
          className="pointer-events-none absolute inset-0 h-full w-full"
        >
          {/* Calibration Grid */}
          {[25, 50, 75].map((v) => (
            <React.Fragment key={v}>
              <line
                x1={v}
                y1={0}
                x2={v}
                y2={100}
                stroke="var(--dial-screen-fg)"
                strokeOpacity={v === 50 ? 0.28 : 0.12}
                strokeWidth={v === 50 ? 0.6 : 0.4}
                vectorEffect="non-scaling-stroke"
              />
              <line
                x1={0}
                y1={v}
                x2={100}
                y2={v}
                stroke="var(--dial-screen-fg)"
                strokeOpacity={v === 50 ? 0.28 : 0.12}
                strokeWidth={v === 50 ? 0.6 : 0.4}
                vectorEffect="non-scaling-stroke"
              />
            </React.Fragment>
          ))}

          {/* Crosshair */}
          <line
            x1={px}
            y1={0}
            x2={px}
            y2={100}
            stroke="var(--dial-screen-accent)"
            strokeOpacity={0.55}
            strokeWidth={0.8}
            strokeDasharray="2 2"
            vectorEffect="non-scaling-stroke"
          />
          <line
            x1={0}
            y1={py}
            x2={100}
            y2={py}
            stroke="var(--dial-screen-accent)"
            strokeOpacity={0.55}
            strokeWidth={0.8}
            strokeDasharray="2 2"
            vectorEffect="non-scaling-stroke"
          />

          {/* Motion Trail */}
          {trail.length > 1 && !reducedMotion && (
            <polyline
              points={trailPoints}
              fill="none"
              stroke="var(--dial-screen-accent)"
              strokeOpacity={0.65}
              strokeWidth={1.6}
              strokeLinecap="round"
              strokeLinejoin="round"
              vectorEffect="non-scaling-stroke"
            />
          )}
        </svg>

        {/* Tactile 1:1 Circular Vector Puck */}
        <span
          aria-hidden="true"
          style={{
            left: `${px}%`,
            top: `${py}%`,
          }}
          className={cn(
            "pointer-events-none absolute h-5 w-5 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-[var(--dial-screen-accent)] bg-[var(--dial-screen-bg)] transition-transform",
            dragging && "scale-110",
          )}
        >
          <span className="absolute inset-1 rounded-full bg-[var(--dial-screen-accent)]" />
        </span>

        {/* Corner Axis Legends */}
        <span className="pointer-events-none absolute bottom-1.5 right-2 font-[family-name:var(--dial-font-mono)] text-[11px] font-semibold tracking-wider text-[var(--dial-screen-fg)]/75 uppercase">
          {xLabel} →
        </span>
        <span className="pointer-events-none absolute top-1.5 left-2 font-[family-name:var(--dial-font-mono)] text-[11px] font-semibold tracking-wider text-[var(--dial-screen-fg)]/75 uppercase">
          ↑ {yLabel}
        </span>
      </div>

      {/* Calibrated Tabular X/Y Readouts */}
      <div className="grid grid-cols-2 gap-2">
        <div className="dial-recessed flex items-center justify-between px-2.5 py-1.5 font-[family-name:var(--dial-font-mono)] text-xs">
          <span className="text-[11px] font-semibold text-[var(--dial-muted)]">{xLabel}</span>
          <span className="dial-tabular font-bold text-[var(--dial-fg)]">
            {Number.isInteger(current.x) ? current.x : current.x.toFixed(1)}
            {xUnit}
          </span>
        </div>
        <div className="dial-recessed flex items-center justify-between px-2.5 py-1.5 font-[family-name:var(--dial-font-mono)] text-xs">
          <span className="text-[11px] font-semibold text-[var(--dial-muted)]">{yLabel}</span>
          <span className="dial-tabular font-bold text-[var(--dial-fg)]">
            {Number.isInteger(current.y) ? current.y : current.y.toFixed(1)}
            {yUnit}
          </span>
        </div>
      </div>
    </div>
  );
}
