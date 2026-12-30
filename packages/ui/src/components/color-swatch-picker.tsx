/**
 * @registry
 * name="color-swatch-picker"
 * type="ui"
 * title="ColorSwatchPicker"
 * description="Tactile anodized chassis and LED phosphor color swatch picker with milled rings, arrow-key navigation, and Web Audio detent."
 * dependencies="clsx,tailwind-merge"
 */

import * as React from "react";
import { CheckIcon } from "../icons/DialIcon";
import { cn } from "../lib/cn";
import { useDial } from "../provider/DialProvider";

export interface HardwareSwatch {
  id: string;
  name: string;
  hex: string;
  code?: string;
}

export interface ColorSwatchPickerProps
  extends Omit<React.HTMLAttributes<HTMLDivElement>, "onChange"> {
  swatches?: readonly HardwareSwatch[];
  value?: string;
  defaultValue?: string;
  onValueChange?: (swatchId: string, swatch: HardwareSwatch) => void;
  label?: string;
  silent?: boolean;
}

const DEFAULT_SWATCHES: readonly HardwareSwatch[] = [
  { id: "braun-orange", name: "Braun Signal", hex: "#e84e1b", code: "RAL-2002" },
  { id: "op1-cobalt", name: "Field Cobalt", hex: "#2e86ff", code: "TE-BLU" },
  { id: "op1-ochre", name: "Field Ochre", hex: "#e5a93b", code: "TE-OCH" },
  { id: "nvis-green", name: "NVIS Emerald", hex: "#18e07a", code: "MIL-G" },
  { id: "crt-p31", name: "CRT Phosphor", hex: "#39ff88", code: "TEK-P31" },
  { id: "anod-slate", name: "Anodized Slate", hex: "#475569", code: "ALU-6061" },
];

function isLightHex(hex: string): boolean {
  const clean = hex.replace("#", "");
  if (clean.length !== 6) return false;
  const r = parseInt(clean.slice(0, 2), 16);
  const g = parseInt(clean.slice(2, 4), 16);
  const b = parseInt(clean.slice(4, 6), 16);
  return 0.299 * r + 0.587 * g + 0.114 * b > 158;
}

export function ColorSwatchPicker({
  swatches = DEFAULT_SWATCHES,
  value: controlledValue,
  defaultValue,
  onValueChange,
  label = "Anodized / LED Swatch",
  silent = false,
  className,
  ...props
}: ColorSwatchPickerProps) {
  const { playSound } = useDial();
  const [uncontrolled, setUncontrolled] = React.useState(
    defaultValue ?? swatches[0]?.id ?? "",
  );
  const currentId = controlledValue !== undefined ? controlledValue : uncontrolled;
  const active = swatches.find((s) => s.id === currentId) ?? swatches[0];
  const itemRefs = React.useRef<Array<HTMLButtonElement | null>>([]);

  const selectIndex = (idx: number) => {
    const target = swatches[idx];
    if (!target) return;
    if (controlledValue === undefined) setUncontrolled(target.id);
    onValueChange?.(target.id, target);
    if (!silent) {
      playSound("detent", swatches.length > 1 ? idx / (swatches.length - 1) : 0.5);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLButtonElement>, idx: number) => {
    let next: number | null = null;
    if (e.key === "ArrowRight" || e.key === "ArrowDown") {
      next = (idx + 1) % swatches.length;
    } else if (e.key === "ArrowLeft" || e.key === "ArrowUp") {
      next = (idx - 1 + swatches.length) % swatches.length;
    } else if (e.key === "Home") {
      next = 0;
    } else if (e.key === "End") {
      next = swatches.length - 1;
    }
    if (next !== null) {
      e.preventDefault();
      selectIndex(next);
      itemRefs.current[next]?.focus();
    }
  };

  return (
    <div className={cn("inline-flex flex-col gap-2 select-none", className)} {...props}>
      <div className="flex items-center justify-between gap-3">
        {label && <span className="dial-etched">{label}</span>}
        {active && (
          <span className="dial-tabular font-[family-name:var(--dial-font-mono)] text-[11px] font-semibold text-[var(--dial-fg)]">
            {active.name} {active.code ? `· ${active.code}` : `· ${active.hex.toUpperCase()}`}
          </span>
        )}
      </div>

      <div
        role="radiogroup"
        aria-label={label}
        className="dial-recessed inline-flex w-fit max-w-full flex-wrap items-center gap-2 p-2"
      >
        {swatches.map((swatch, idx) => {
          const selected = swatch.id === active?.id;
          const light = isLightHex(swatch.hex);

          return (
            <button
              key={swatch.id}
              ref={(el) => {
                itemRefs.current[idx] = el;
              }}
              type="button"
              role="radio"
              aria-checked={selected}
              aria-label={`${swatch.name} (${swatch.hex})`}
              tabIndex={selected ? 0 : -1}
              onClick={() => selectIndex(idx)}
              onKeyDown={(e) => handleKeyDown(e, idx)}
              className={cn(
                "dial-tactile-chip dial-hit-44 dial-focus-ring relative flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border-2 transition-[transform,box-shadow,border-color] duration-150",
                selected
                  ? "border-[var(--dial-fg)] ring-2 ring-[var(--dial-accent)] ring-offset-2 ring-offset-[var(--dial-recessed)]"
                  : "border-[var(--dial-border-strong)] hover:border-[var(--dial-fg)]",
              )}
              style={{ backgroundColor: swatch.hex }}
            >
              {selected && (
                <CheckIcon
                  size={14}
                  className={light ? "text-neutral-950" : "text-white"}
                />
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}
