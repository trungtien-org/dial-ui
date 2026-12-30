/**
 * @registry
 * name="status-dot"
 * type="ui"
 * title="StatusLed"
 * description="Machined hardware bezel status LED (power, signal, clip, standby, fault) with crisp optical dome and non-color state label."
 * dependencies="clsx,tailwind-merge"
 */

import * as React from "react";
import { cn } from "../lib/cn";

export type StatusLedTone = "power" | "signal" | "clip" | "standby" | "fault";

export interface StatusLedProps extends React.HTMLAttributes<HTMLSpanElement> {
  status?: StatusLedTone;
  /** Human-readable status text (ensures state is never conveyed by color alone) */
  label?: string;
  /** Optional short telemetry code (e.g. "48kHz", "+4dBu") */
  code?: string;
  pulse?: boolean;
  /** Opt-in live region role="status" for dynamically updating telemetry */
  live?: boolean;
  size?: "sm" | "md";
}

const TONE_MAP: Record<StatusLedTone, { fill: string; fallbackLabel: string }> = {
  power: { fill: "bg-[var(--dial-success)]", fallbackLabel: "Power on" },
  signal: { fill: "bg-[var(--dial-info)]", fallbackLabel: "Signal lock" },
  clip: { fill: "bg-[var(--dial-warning)]", fallbackLabel: "Signal clip" },
  standby: { fill: "bg-[var(--dial-muted)]/60", fallbackLabel: "Standby" },
  fault: { fill: "bg-[var(--dial-danger)]", fallbackLabel: "Fault" },
};

export function StatusLed({
  status = "power",
  label,
  code,
  pulse = false,
  live = false,
  size = "md",
  className,
  ...props
}: StatusLedProps) {
  const tone = TONE_MAP[status];
  const lensClass = size === "sm" ? "h-2 w-2" : "h-2.5 w-2.5";

  return (
    <span
      role={live ? "status" : undefined}
      aria-label={label ? undefined : tone.fallbackLabel}
      className={cn(
        "inline-flex items-center gap-2 font-[family-name:var(--dial-font-mono)] text-xs font-semibold text-[var(--dial-fg)] select-none",
        className,
      )}
      {...props}
    >
      {/* Machined bezel collar + crisp diffused optical lens (zero garish glow) */}
      <span
        aria-hidden="true"
        className="relative inline-flex shrink-0 items-center justify-center rounded-full border border-[var(--dial-border-strong)] bg-[var(--dial-recessed)] p-1 shadow-[var(--dial-shadow-inset)]"
      >
        <span
          className={cn(
            "relative block rounded-full transition-[background-color,opacity] duration-150",
            lensClass,
            tone.fill,
            pulse && status !== "standby" && "dial-led-pulse",
          )}
        >
          <span className="pointer-events-none absolute top-[1px] left-[1px] h-[2px] w-[2px] rounded-full bg-[var(--dial-bevel-light)]" />
        </span>
      </span>

      {label && <span className="tracking-[0.04em]">{label}</span>}
      {code && (
        <span className="dial-tabular rounded-[var(--dial-radius-sm)] bg-[var(--dial-recessed)] px-1.5 py-0.5 text-[11px] font-medium text-[var(--dial-muted)]">
          {code}
        </span>
      )}
    </span>
  );
}
