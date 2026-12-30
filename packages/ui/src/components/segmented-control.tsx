/**
 * @registry
 * name="segmented-control"
 * type="ui"
 * title="SegmentedSwitch"
 * description="Multi-position hardware selector switch with transform-driven sliding thumb indicator, arrow-key navigation, and optional Web Audio detent."
 * dependencies="clsx,tailwind-merge"
 */

import * as React from "react";
import { cn } from "../lib/cn";
import { useDial } from "../provider/DialProvider";

export interface SegmentedOption<T extends string = string> {
  value: T;
  label: string;
  icon?: React.ReactNode;
  disabled?: boolean;
}

export interface SegmentedSwitchProps<T extends string = string>
  extends Omit<React.HTMLAttributes<HTMLDivElement>, "onChange"> {
  options: readonly SegmentedOption<T>[];
  value?: T;
  defaultValue?: T;
  onValueChange?: (value: T) => void;
  /** Accessible group label */
  label?: string;
  size?: "sm" | "md";
  fullWidth?: boolean;
  /** Disable procedural Web Audio detent click */
  silent?: boolean;
}

export function SegmentedSwitch<T extends string = string>({
  options,
  value: controlledValue,
  defaultValue,
  onValueChange,
  label = "Segmented selector",
  size = "md",
  fullWidth = false,
  silent = false,
  className,
  ...props
}: SegmentedSwitchProps<T>) {
  const { playSound, reducedMotion } = useDial();
  const firstEnabled = options.find((o) => !o.disabled)?.value ?? options[0]?.value;
  const [uncontrolled, setUncontrolled] = React.useState<T | undefined>(
    defaultValue ?? firstEnabled,
  );
  const current = controlledValue !== undefined ? controlledValue : uncontrolled;

  const trackRef = React.useRef<HTMLDivElement | null>(null);
  const itemRefs = React.useRef<Array<HTMLButtonElement | null>>([]);
  const hasPaintedRef = React.useRef(false);

  const [thumb, setThumb] = React.useState<{ x: number; width: number; animate: boolean }>({
    x: 0,
    width: 0,
    animate: false,
  });

  const activeIndex = Math.max(
    0,
    options.findIndex((o) => o.value === current),
  );

  const measureThumb = React.useCallback(
    (animate: boolean) => {
      const btn = itemRefs.current[activeIndex];
      if (!btn) return;
      const x = Math.round(btn.offsetLeft);
      const width = Math.round(btn.offsetWidth);
      setThumb((prev) =>
        prev.x === x && prev.width === width && prev.animate === animate
          ? prev
          : { x, width, animate },
      );
    },
    [activeIndex],
  );

  React.useLayoutEffect(() => {
    const shouldAnimate = hasPaintedRef.current && !reducedMotion;
    measureThumb(shouldAnimate);
    hasPaintedRef.current = true;
  }, [measureThumb, options.length, size, fullWidth, reducedMotion]);

  React.useEffect(() => {
    const node = trackRef.current;
    if (!node || typeof ResizeObserver === "undefined") return;
    const ro = new ResizeObserver(() => measureThumb(false));
    ro.observe(node);
    return () => ro.disconnect();
  }, [measureThumb]);

  const selectIndex = (nextIdx: number) => {
    const target = options[nextIdx];
    if (!target || target.disabled || target.value === current) return;
    if (controlledValue === undefined) setUncontrolled(target.value);
    onValueChange?.(target.value);
    if (!silent) {
      const ratio = options.length > 1 ? nextIdx / (options.length - 1) : 0.5;
      playSound("detent", ratio);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLButtonElement>, idx: number) => {
    const enabledIndices = options
      .map((opt, i) => (opt.disabled ? -1 : i))
      .filter((i) => i >= 0);
    if (enabledIndices.length === 0) return;

    const pos = enabledIndices.indexOf(idx);
    let nextIdx: number | null = null;
    if (e.key === "ArrowRight" || e.key === "ArrowDown") {
      nextIdx = enabledIndices[(pos + 1) % enabledIndices.length];
    } else if (e.key === "ArrowLeft" || e.key === "ArrowUp") {
      nextIdx = enabledIndices[(pos - 1 + enabledIndices.length) % enabledIndices.length];
    } else if (e.key === "Home") {
      nextIdx = enabledIndices[0];
    } else if (e.key === "End") {
      nextIdx = enabledIndices[enabledIndices.length - 1];
    }

    if (nextIdx !== null) {
      e.preventDefault();
      selectIndex(nextIdx);
      itemRefs.current[nextIdx]?.focus();
    }
  };

  return (
    <div
      ref={trackRef}
      role="radiogroup"
      aria-label={label}
      className={cn(
        "dial-recessed relative inline-flex max-w-full items-center p-1 select-none",
        fullWidth ? "flex w-full" : "w-fit self-start",
        className,
      )}
      {...props}
    >
      {/* Single sliding thumb driven exclusively by transform (never left/margin) */}
      {thumb.width > 0 && (
        <span
          aria-hidden="true"
          className="pointer-events-none absolute top-1 bottom-1 left-0 rounded-[var(--dial-recessed-inner-radius)] border border-[var(--dial-border-strong)] bg-[var(--dial-surface-elevated)] shadow-[var(--dial-shadow)]"
          style={{
            width: `${thumb.width}px`,
            transform: `translateX(${thumb.x}px)`,
            transition: thumb.animate
              ? "transform var(--dial-dur-glide) var(--dial-ease-glide), width var(--dial-dur-glide) var(--dial-ease-glide)"
              : "none",
          }}
        />
      )}

      {options.map((opt, idx) => {
        const selected = opt.value === current;
        const padClass =
          size === "sm"
            ? opt.icon
              ? "h-7 pl-2 pr-2.5 text-[11px]"
              : "h-7 px-2.5 text-[11px]"
            : opt.icon
              ? "h-8 pl-2.5 pr-3 text-xs"
              : "h-8 px-3 text-xs";
        return (
          <button
            key={opt.value}
            ref={(el) => {
              itemRefs.current[idx] = el;
            }}
            type="button"
            role="radio"
            aria-checked={selected}
            tabIndex={selected ? 0 : -1}
            disabled={opt.disabled}
            onClick={() => selectIndex(idx)}
            onKeyDown={(e) => handleKeyDown(e, idx)}
            className={cn(
              "dial-focus-ring relative z-10 inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-[var(--dial-recessed-inner-radius)] font-[family-name:var(--dial-font-mono)] font-semibold tracking-[0.04em] transition-colors duration-150 disabled:cursor-not-allowed disabled:opacity-45",
              padClass,
              fullWidth && "flex-1 min-w-0",
              selected && thumb.width === 0
                ? "border border-[var(--dial-border-strong)] bg-[var(--dial-surface-elevated)] text-[var(--dial-fg)] shadow-[var(--dial-shadow)]"
                : selected
                  ? "text-[var(--dial-fg)]"
                  : "text-[var(--dial-muted)] hover:text-[var(--dial-fg)]",
            )}
          >
            {opt.icon && <span aria-hidden="true" className="shrink-0">{opt.icon}</span>}
            <span className="truncate">{opt.label}</span>
          </button>
        );
      })}
    </div>
  );
}
