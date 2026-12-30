/**
 * @registry
 * name="modulation-matrix"
 * type="block"
 * title="ModulationMatrix"
 * description="Bipolar synth modulation routing matrix mapping modulation sources (LFO, ENV, VEL, XY) to target destinations with click/arrow bipolar depth cells (-100%..+100%), bypass, and clear controls."
 */

import * as React from "react";
import { cn } from "../lib/cn";
import { clamp } from "../lib/physics";
import { useDial } from "../provider/DialProvider";

export interface ModMatrixRoute {
  source: string;
  destination: string;
  /** Bipolar modulation depth in [-100..100] */
  amount: number;
}

export interface ModulationMatrixProps {
  /** Row labels representing modulation sources */
  sources?: string[];
  /** Column labels representing modulation destinations */
  destinations?: string[];
  /** Controlled routing depths keyed by `${source}->${destination}` */
  values?: Record<string, number>;
  /** Initial uncontrolled depths */
  defaultValues?: Record<string, number>;
  /** Fired whenever a cell depth changes */
  onValuesChange?: (next: Record<string, number>) => void;
  /** Matrix header title */
  title?: string;
  /** Step increment for keyboard adjustments (default 10) */
  step?: number;
  /** Disable interaction */
  disabled?: boolean;
  className?: string;
}

const DEFAULT_SOURCES = ["LFO 1", "ENV 1", "VEL", "XY-X"];
const DEFAULT_DESTINATIONS = ["CUTOFF", "PITCH", "AMP", "PAN"];
const DEFAULT_VALUES: Record<string, number> = {
  "LFO 1->CUTOFF": 45,
  "ENV 1->CUTOFF": 70,
  "VEL->AMP": 60,
  "XY-X->PAN": -35,
};

function routeKey(source: string, destination: string): string {
  return `${source}->${destination}`;
}

export function ModulationMatrix({
  sources = DEFAULT_SOURCES,
  destinations = DEFAULT_DESTINATIONS,
  values: controlledValues,
  defaultValues = DEFAULT_VALUES,
  onValuesChange,
  title = "MODULATION MATRIX",
  step = 10,
  disabled = false,
  className,
}: ModulationMatrixProps) {
  const { playSound } = useDial();
  const [uncontrolled, setUncontrolled] = React.useState<Record<string, number>>(defaultValues);
  const [bypassed, setBypassed] = React.useState(false);

  const values = controlledValues ?? uncontrolled;

  const commit = (next: Record<string, number>) => {
    if (controlledValues === undefined) setUncontrolled(next);
    onValuesChange?.(next);
  };

  const setCell = (source: string, destination: string, rawAmount: number) => {
    if (disabled) return;
    const key = routeKey(source, destination);
    const amount = clamp(Math.round(rawAmount), -100, 100);
    const next = { ...values };
    if (amount === 0) {
      delete next[key];
    } else {
      next[key] = amount;
    }
    playSound("detent", (amount + 100) / 200);
    commit(next);
  };

  const cycleCell = (source: string, destination: string) => {
    const current = values[routeKey(source, destination)] ?? 0;
    const next =
      current === 0 ? 50 : current > 0 && current < 100 ? 100 : current === 100 ? -50 : 0;
    setCell(source, destination, next);
  };

  const activeCount = Object.values(values).filter((v) => v !== 0).length;

  return (
    <div
      className={cn(
        "dial-panel flex flex-col gap-3 p-3.5",
        disabled && "opacity-55",
        className,
      )}
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="dial-etched">{title}</span>
          <span className="dial-tabular rounded bg-[var(--dial-recessed)] px-1.5 py-0.5 font-[family-name:var(--dial-font-mono)] text-[11px] font-semibold text-[var(--dial-fg)]">
            {activeCount} ACTIVE
          </span>
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            disabled={disabled}
            aria-pressed={bypassed}
            onClick={() => {
              playSound("click");
              setBypassed((b) => !b);
            }}
            className={cn(
              "dial-btn dial-focus-ring h-6 cursor-pointer border px-2 font-[family-name:var(--dial-font-mono)] text-[11px] font-bold uppercase",
              bypassed
                ? "border-[var(--dial-warning)] bg-[var(--dial-warning)] text-[var(--dial-warning-fg)]"
                : "border-[var(--dial-border)] bg-[var(--dial-recessed)] text-[var(--dial-muted)]",
            )}
          >
            {bypassed ? "BYPASSED" : "BYPASS"}
          </button>
          <button
            type="button"
            disabled={disabled || activeCount === 0}
            onClick={() => {
              playSound("toggle-off");
              commit({});
            }}
            className="dial-btn dial-focus-ring h-6 cursor-pointer border border-[var(--dial-border)] bg-[var(--dial-recessed)] px-2 font-[family-name:var(--dial-font-mono)] text-[11px] font-bold uppercase text-[var(--dial-muted)] hover:text-[var(--dial-fg)] disabled:opacity-45"
          >
            CLEAR
          </button>
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full min-w-[340px] border-separate border-spacing-1">
          <thead>
            <tr>
              <th className="px-2 py-1 text-left font-[family-name:var(--dial-font-mono)] text-[11px] font-semibold text-[var(--dial-muted)] uppercase">
                SRC / DEST
              </th>
              {destinations.map((dest) => (
                <th
                  key={dest}
                  className="px-2 py-1 text-center font-[family-name:var(--dial-font-mono)] text-[11px] font-bold text-[var(--dial-fg)] uppercase"
                >
                  {dest}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {sources.map((src) => (
              <tr key={src}>
                <th
                  scope="row"
                  className="whitespace-nowrap px-2 py-1 text-left font-[family-name:var(--dial-font-mono)] text-[11px] font-bold text-[var(--dial-fg)] uppercase"
                >
                  {src}
                </th>
                {destinations.map((dest) => {
                  const amount = values[routeKey(src, dest)] ?? 0;
                  const active = amount !== 0 && !bypassed;
                  const widthPct = Math.abs(amount) / 2;
                  return (
                    <td key={dest} className="p-0">
                      <button
                        type="button"
                        disabled={disabled}
                        aria-label={`${src} to ${dest}: ${amount}%`}
                        onClick={() => cycleCell(src, dest)}
                        onKeyDown={(e) => {
                          const delta = e.shiftKey ? 5 : step;
                          if (e.key === "ArrowUp" || e.key === "ArrowRight") {
                            e.preventDefault();
                            setCell(src, dest, amount + delta);
                          } else if (e.key === "ArrowDown" || e.key === "ArrowLeft") {
                            e.preventDefault();
                            setCell(src, dest, amount - delta);
                          } else if (e.key === "0" || e.key === "Backspace" || e.key === "Delete") {
                            e.preventDefault();
                            setCell(src, dest, 0);
                          }
                        }}
                        className={cn(
                          "dial-focus-ring relative flex h-10 w-full cursor-pointer flex-col items-center justify-center gap-1 rounded-[var(--dial-radius-sm)] border px-1.5 font-[family-name:var(--dial-font-mono)] text-[11px] transition-colors",
                          active
                            ? "border-[var(--dial-border-strong)] bg-[var(--dial-surface-elevated)] font-bold text-[var(--dial-fg)]"
                            : "border-[var(--dial-border)] bg-[var(--dial-recessed)]/70 font-medium text-[var(--dial-muted)] hover:border-[var(--dial-border-strong)]",
                        )}
                      >
                        <span className="dial-tabular leading-none">
                          {amount === 0 ? "—" : `${amount > 0 ? "+" : ""}${amount}%`}
                        </span>
                        {/* Bipolar center-zero bar */}
                        <span
                          aria-hidden="true"
                          className="relative h-1 w-full overflow-hidden rounded-full bg-[var(--dial-border)]/60"
                        >
                          <span className="absolute top-0 bottom-0 left-1/2 w-px bg-[var(--dial-muted)]/60" />
                          {amount !== 0 && (
                            <span
                              className="absolute top-0 bottom-0 rounded-full"
                              style={{
                                left: amount > 0 ? "50%" : `${50 - widthPct}%`,
                                width: `${widthPct}%`,
                                backgroundColor: bypassed
                                  ? "var(--dial-muted)"
                                  : amount > 0
                                    ? "var(--dial-accent)"
                                    : "var(--dial-accent-3)",
                              }}
                            />
                          )}
                        </span>
                      </button>
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
