/**
 * @registry
 * name="input"
 * type="ui"
 * title="Input"
 * description="Recessed machined instrument text input with optional technical unit suffix (Hz, dB, ms, V)."
 */

import * as React from "react";
import { cn } from "../lib/cn";

export interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  /** Optional left prefix legend (e.g. "CH1") */
  prefixLabel?: string;
  /** Optional right unit legend (e.g. "Hz", "dB", "ms") */
  unit?: string;
  /** Render inside a dark OLED/phosphor screen readout style */
  screen?: boolean;
}

export const Input = React.forwardRef<HTMLInputElement, InputProps>(
  ({ className, prefixLabel, unit, screen = false, type = "text", ...props }, ref) => {
    const baseClasses = cn(
      "h-9 w-full min-w-0 bg-transparent px-3 text-base sm:text-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--dial-accent)] placeholder:text-[var(--dial-muted)]/70 disabled:cursor-not-allowed disabled:opacity-50",
      screen
        ? "font-[family-name:var(--dial-font-mono)] text-[var(--dial-screen-fg)] dial-tabular"
        : "text-[var(--dial-fg)]",
    );

    if (!prefixLabel && !unit) {
      return (
        <input
          ref={ref}
          type={type}
          className={cn(
            "dial-input",
            screen ? "dial-screen" : "dial-recessed",
            "h-9 w-full min-w-0 px-3 text-base sm:text-sm transition-colors focus-visible:outline-2 focus-visible:outline-[var(--dial-accent)] focus-visible:border-[var(--dial-accent)] disabled:cursor-not-allowed disabled:opacity-50",
            screen
              ? "font-[family-name:var(--dial-font-mono)] text-[var(--dial-screen-fg)] placeholder:text-[var(--dial-screen-fg)]/45 dial-tabular"
              : "text-[var(--dial-fg)] placeholder:text-[var(--dial-muted)]/75",
            className,
          )}
          {...props}
        />
      );
    }

    return (
      <div
        className={cn(
          "dial-input flex h-9 w-full items-center overflow-hidden focus-within:ring-2 focus-within:ring-[var(--dial-accent)]",
          screen ? "dial-screen" : "dial-recessed",
          className,
        )}
      >
        {prefixLabel && (
          <span className="flex h-full items-center border-r border-[var(--dial-border)] px-2.5 font-[family-name:var(--dial-font-mono)] text-[11px] font-semibold uppercase tracking-[0.06em] text-[var(--dial-muted)]">
            {prefixLabel}
          </span>
        )}
        <input ref={ref} type={type} className={baseClasses} {...props} />
        {unit && (
          <span className="flex h-full items-center border-l border-[var(--dial-border)] px-2.5 font-[family-name:var(--dial-font-mono)] text-[11px] font-semibold text-[var(--dial-muted)]">
            {unit}
          </span>
        )}
      </div>
    );
  },
);
Input.displayName = "Input";
