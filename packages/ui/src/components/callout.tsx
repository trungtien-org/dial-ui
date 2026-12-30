/**
 * @registry
 * name="callout"
 * type="ui"
 * title="TechCallout"
 * description="Compact technical instrument callout for voltage rails, signal advisories, and calibration notes with single-layer hairline border."
 * dependencies="clsx,tailwind-merge"
 */

import * as React from "react";
import { CloseIcon, ShieldAlertIcon, SignalIcon, SparkIcon } from "../icons/DialIcon";
import { cn } from "../lib/cn";
import { useDial } from "../provider/DialProvider";

export type TechCalloutTone = "note" | "tip" | "voltage" | "signal" | "fault";

export interface TechCalloutProps extends React.HTMLAttributes<HTMLDivElement> {
  tone?: TechCalloutTone;
  title?: string;
  /** Optional etched technical spec tag (e.g. "±12V RAIL", "48V PHANTOM") */
  code?: string;
  dismissible?: boolean;
  onDismiss?: () => void;
}

const TONE_CONFIG: Record<
  TechCalloutTone,
  { border: string; iconColor: string; defaultCode: string }
> = {
  note: {
    border: "border-l-[var(--dial-border-strong)]",
    iconColor: "text-[var(--dial-muted)]",
    defaultCode: "TECH NOTE",
  },
  tip: {
    border: "border-l-[var(--dial-success)]",
    iconColor: "text-[var(--dial-success)]",
    defaultCode: "CAL TIP",
  },
  voltage: {
    border: "border-l-[var(--dial-warning)]",
    iconColor: "text-[var(--dial-warning)]",
    defaultCode: "VOLTAGE",
  },
  signal: {
    border: "border-l-[var(--dial-info)]",
    iconColor: "text-[var(--dial-info)]",
    defaultCode: "SIGNAL",
  },
  fault: {
    border: "border-l-[var(--dial-danger)]",
    iconColor: "text-[var(--dial-danger)]",
    defaultCode: "FAULT",
  },
};

export function TechCallout({
  tone = "note",
  title,
  code,
  dismissible = false,
  onDismiss,
  children,
  className,
  ...props
}: TechCalloutProps) {
  const { playSound } = useDial();
  const [dismissed, setDismissed] = React.useState(false);

  if (dismissed) return null;

  const cfg = TONE_CONFIG[tone];
  const Icon =
    tone === "voltage" || tone === "fault"
      ? ShieldAlertIcon
      : tone === "signal"
        ? SignalIcon
        : SparkIcon;

  return (
    <div
      role={tone === "fault" || tone === "voltage" ? "alert" : "note"}
      className={cn(
        "relative flex items-start gap-3 rounded-[var(--dial-radius-sm)] border border-[var(--dial-border)] border-l-[3px] bg-[var(--dial-recessed)]/65 px-3.5 py-3 text-sm text-[var(--dial-fg)]",
        cfg.border,
        className,
      )}
      {...props}
    >
      <span aria-hidden="true" className={cn("mt-0.5 shrink-0", cfg.iconColor)}>
        <Icon size={16} />
      </span>

      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-baseline gap-2">
          <span className="font-[family-name:var(--dial-font-mono)] text-[11px] font-bold tracking-[0.08em] text-[var(--dial-muted)] uppercase">
            {code ?? cfg.defaultCode}
          </span>
          {title && (
            <span className="font-[family-name:var(--dial-font-display)] text-sm font-semibold text-[var(--dial-fg)]">
              {title}
            </span>
          )}
        </div>
        <div className="mt-1 text-xs leading-relaxed text-[var(--dial-muted)]">{children}</div>
      </div>

      {dismissible && (
        <button
          type="button"
          aria-label="Dismiss callout"
          onClick={() => {
            playSound("click");
            setDismissed(true);
            onDismiss?.();
          }}
          className="dial-focus-ring inline-flex h-7 w-7 shrink-0 cursor-pointer items-center justify-center rounded-[var(--dial-inner-radius)] text-[var(--dial-muted)] transition-colors hover:bg-[var(--dial-surface)] hover:text-[var(--dial-fg)]"
        >
          <CloseIcon size={14} />
        </button>
      )}
    </div>
  );
}
