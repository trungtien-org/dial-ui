/**
 * @registry
 * name="slide-to-confirm"
 * type="ui"
 * title="SafetySlideSwitch"
 * description="Cockpit and modular synth safety slide-to-confirm interlock: 1:1 drag committing at >=82% width with held thumb scale(0.9), spring-back, and keyboard fallback."
 * dependencies="clsx,tailwind-merge"
 */

import * as React from "react";
import { CheckIcon, ChevronRightIcon, LockIcon, UnlockIcon } from "../icons/DialIcon";
import { cn } from "../lib/cn";
import { useDial } from "../provider/DialProvider";

export interface SafetySlideSwitchProps
  extends Omit<React.HTMLAttributes<HTMLDivElement>, "onChange"> {
  label?: string;
  confirmedLabel?: string;
  /** Fraction of travel required to commit (default 0.82) */
  threshold?: number;
  confirmed?: boolean;
  defaultConfirmed?: boolean;
  onConfirm?: () => void;
  onReset?: () => void;
  resettable?: boolean;
  tone?: "accent" | "danger" | "warning";
  disabled?: boolean;
}

const THUMB_WIDTH = 44;

export function SafetySlideSwitch({
  label = "SLIDE TO ARM",
  confirmedLabel = "INTERLOCK ARMED",
  threshold = 0.82,
  confirmed: controlledConfirmed,
  defaultConfirmed = false,
  onConfirm,
  onReset,
  resettable = true,
  tone = "accent",
  disabled = false,
  className,
  ...props
}: SafetySlideSwitchProps) {
  const { playSound, reducedMotion } = useDial();
  const [uncontrolledConfirmed, setUncontrolledConfirmed] = React.useState(defaultConfirmed);
  const isConfirmed =
    controlledConfirmed !== undefined ? controlledConfirmed : uncontrolledConfirmed;

  const trackRef = React.useRef<HTMLDivElement | null>(null);
  const [trackWidth, setTrackWidth] = React.useState(240);
  const [progress, setProgress] = React.useState(isConfirmed ? 1 : 0);
  const [dragging, setDragging] = React.useState(false);

  const dragStartXRef = React.useRef(0);
  const lastXRef = React.useRef(0);
  const lastTimeRef = React.useRef(0);
  const velocityRef = React.useRef(0);
  const maxTravelRef = React.useRef(180);

  React.useEffect(() => {
    setProgress(isConfirmed ? 1 : 0);
  }, [isConfirmed]);

  React.useLayoutEffect(() => {
    const node = trackRef.current;
    if (!node) return;
    const update = () => {
      const w = node.clientWidth || 240;
      setTrackWidth(w);
      maxTravelRef.current = Math.max(40, w - THUMB_WIDTH - 8);
    };
    update();
    if (typeof ResizeObserver === "undefined") return;
    const ro = new ResizeObserver(update);
    ro.observe(node);
    return () => ro.disconnect();
  }, []);

  const measureTravel = () => {
    const w = trackRef.current?.clientWidth || trackWidth;
    const travel = Math.max(40, w - THUMB_WIDTH - 8);
    maxTravelRef.current = travel;
    return travel;
  };

  const commitConfirm = React.useCallback(() => {
    if (controlledConfirmed === undefined) setUncontrolledConfirmed(true);
    setProgress(1);
    playSound("guard-open");
    onConfirm?.();
  }, [controlledConfirmed, onConfirm, playSound]);

  const handleReset = React.useCallback(() => {
    if (disabled) return;
    if (controlledConfirmed === undefined) setUncontrolledConfirmed(false);
    setProgress(0);
    playSound("toggle-off");
    onReset?.();
  }, [controlledConfirmed, disabled, onReset, playSound]);

  const handlePointerDown = (e: React.PointerEvent<HTMLButtonElement>) => {
    if (disabled || isConfirmed || e.button !== 0) return;
    measureTravel();
    e.currentTarget.setPointerCapture(e.pointerId);
    dragStartXRef.current = e.clientX;
    lastXRef.current = e.clientX;
    lastTimeRef.current = performance.now();
    velocityRef.current = 0;
    setDragging(true);
    playSound("tick", 0.25);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLButtonElement>) => {
    if (!dragging || isConfirmed) return;
    const travel = maxTravelRef.current;
    const dx = e.clientX - dragStartXRef.current;
    const next = Math.max(0, Math.min(1, dx / travel));
    const now = performance.now();
    const dt = Math.max(1, now - lastTimeRef.current);
    velocityRef.current = (e.clientX - lastXRef.current) / dt;
    lastXRef.current = e.clientX;
    lastTimeRef.current = now;
    setProgress(next);

    if (next >= threshold) {
      setDragging(false);
      commitConfirm();
    }
  };

  const finishDrag = () => {
    if (!dragging) return;
    setDragging(false);
    // Commit at >= threshold (82%) or past 65% with fast intentional flick
    if (progress >= threshold || (progress >= 0.65 && velocityRef.current >= 0.55)) {
      commitConfirm();
    } else {
      setProgress(0);
      playSound("tick", 0.15);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLButtonElement>) => {
    if (disabled) return;
    if (!isConfirmed && (e.key === "Enter" || e.key === " " || e.key === "ArrowRight")) {
      e.preventDefault();
      commitConfirm();
    } else if (isConfirmed && resettable && (e.key === "Escape" || e.key === "ArrowLeft")) {
      e.preventDefault();
      handleReset();
    }
  };

  const fillTone =
    tone === "danger"
      ? "bg-[var(--dial-danger)]"
      : tone === "warning"
        ? "bg-[var(--dial-warning)]"
        : "bg-[var(--dial-accent)]";

  const maxTravel = Math.max(40, trackWidth - THUMB_WIDTH - 8);
  const travelPx = Math.round(progress * maxTravel);

  return (
    <div className={cn("flex w-full flex-col gap-1.5 select-none", className)} {...props}>
      <div
        ref={trackRef}
        className={cn(
          "dial-recessed relative flex h-12 w-full items-center overflow-hidden p-1",
          disabled && "pointer-events-none opacity-45",
        )}
      >
        {/* Linear progress bar behind track */}
        <div
          aria-hidden="true"
          className={cn("pointer-events-none absolute inset-y-0 left-0 opacity-20", fillTone)}
          style={{
            width: `${Math.round(progress * 100)}%`,
            transition: dragging || reducedMotion ? "none" : "width var(--dial-dur-glide) var(--dial-ease-glide)",
          }}
        />

        {/* Centered etched instruction */}
        <div
          className={cn(
            "pointer-events-none relative z-10 flex w-full items-center justify-center gap-1.5 font-[family-name:var(--dial-font-mono)] text-[11px] font-bold tracking-[0.1em] uppercase",
            isConfirmed && resettable ? "pl-16 pr-14" : "px-12",
          )}
        >
          {isConfirmed ? (
            <>
              <CheckIcon size={13} className="shrink-0 text-[var(--dial-success)]" />
              <span className="truncate text-[var(--dial-fg)]">{confirmedLabel}</span>
            </>
          ) : (
            <>
              <span className="truncate text-[var(--dial-muted)]">{label}</span>
              <ChevronRightIcon size={12} className="shrink-0 text-[var(--dial-muted)] opacity-70" />
            </>
          )}
        </div>

        {/* Draggable safety interlock thumb (scale 0.9 while held) */}
        <button
          type="button"
          role="switch"
          aria-checked={isConfirmed}
          aria-label={isConfirmed ? confirmedLabel : `${label} (press Enter or Space to confirm)`}
          disabled={disabled}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={finishDrag}
          onPointerCancel={finishDrag}
          onKeyDown={handleKeyDown}
          data-dragging={dragging ? "true" : undefined}
          className={cn(
            "dial-focus-ring absolute top-1 left-1 z-20 flex h-10 w-11 cursor-grab items-center justify-center rounded-[var(--dial-recessed-inner-radius)] border shadow-[var(--dial-shadow)] touch-none active:cursor-grabbing",
            isConfirmed
              ? "border-[var(--dial-success)] bg-[var(--dial-success)] text-[var(--dial-success-fg)]"
              : "border-[var(--dial-border-strong)] bg-[var(--dial-surface-elevated)] text-[var(--dial-fg)]",
          )}
          style={{
            transform: `translateX(${travelPx}px) scale(${dragging ? 0.9 : 1})`,
            transition:
              dragging || reducedMotion
                ? "none"
                : "transform var(--dial-dur-glide) var(--dial-ease-glide), background-color var(--dial-dur-fast) var(--dial-ease-out)",
          }}
        >
          {isConfirmed ? <UnlockIcon size={16} /> : <LockIcon size={16} />}
        </button>

        {isConfirmed && resettable && (
          <button
            type="button"
            onClick={handleReset}
            className="dial-tactile-chip dial-focus-ring absolute left-2 z-20 cursor-pointer rounded-[var(--dial-recessed-inner-radius)] border border-[var(--dial-border-strong)] bg-[var(--dial-surface-elevated)] px-2 py-1 font-[family-name:var(--dial-font-mono)] text-[11px] font-bold text-[var(--dial-muted)] hover:text-[var(--dial-fg)]"
          >
            RESET
          </button>
        )}
      </div>
    </div>
  );
}
