/**
 * @registry
 * name="announcement-bar"
 * type="ui"
 * title="AnnouncementBar"
 * description="System hardware annunciator strip with tone LED, optional live countdown, CTA button, and dismiss control."
 * dependencies="clsx,tailwind-merge"
 */

import * as React from "react";
import { CloseIcon } from "../icons/DialIcon";
import { cn } from "../lib/cn";
import { useDial } from "../provider/DialProvider";

export interface AnnouncementBarProps extends React.HTMLAttributes<HTMLDivElement> {
  badge?: string;
  message: React.ReactNode;
  tone?: "accent" | "info" | "warning" | "success";
  ctaLabel?: string;
  onCtaClick?: () => void;
  countdownSeconds?: number;
  dismissible?: boolean;
  onDismiss?: () => void;
}

export function AnnouncementBar({
  badge = "SYS-NOTICE",
  message,
  tone = "accent",
  ctaLabel,
  onCtaClick,
  countdownSeconds,
  dismissible = true,
  onDismiss,
  className,
  ...props
}: AnnouncementBarProps) {
  const { playSound } = useDial();
  const [dismissed, setDismissed] = React.useState(false);
  const [secs, setSecs] = React.useState(countdownSeconds ?? 0);

  React.useEffect(() => {
    if (!countdownSeconds || countdownSeconds <= 0) return;
    setSecs(countdownSeconds);
    const id = window.setInterval(() => {
      setSecs((s) => (s > 0 ? s - 1 : 0));
    }, 1000);
    return () => window.clearInterval(id);
  }, [countdownSeconds]);

  if (dismissed) return null;

  const toneVar =
    tone === "success"
      ? "var(--dial-success)"
      : tone === "warning"
        ? "var(--dial-warning)"
        : tone === "info"
          ? "var(--dial-info)"
          : "var(--dial-accent)";

  const mm = String(Math.floor(secs / 60)).padStart(2, "0");
  const ss = String(secs % 60).padStart(2, "0");

  return (
    <div
      role="region"
      aria-label="System announcement"
      className={cn(
        "dial-panel flex flex-wrap items-center justify-between gap-3 px-3.5 py-2 text-xs",
        className,
      )}
      style={{ borderLeft: `3px solid ${toneVar}` }}
      {...props}
    >
      <div className="flex flex-wrap items-center gap-2.5">
        <span
          className="inline-flex items-center gap-1.5 rounded-[var(--dial-radius-sm)] px-2 py-0.5 font-[family-name:var(--dial-font-mono)] text-[11px] font-bold tracking-[0.08em] uppercase text-white"
          style={{ backgroundColor: toneVar }}
        >
          <span className="h-1.5 w-1.5 rounded-full bg-[var(--dial-screen-fg)]/90" />
          {badge}
        </span>
        <span className="text-[var(--dial-fg)]">{message}</span>
        {countdownSeconds !== undefined && secs > 0 && (
          <span className="dial-screen dial-tabular px-2 py-0.5 text-[11px] font-semibold">
            T-{mm}:{ss}
          </span>
        )}
      </div>

      <div className="flex items-center gap-2">
        {ctaLabel && (
          <button
            type="button"
            onClick={() => {
              playSound("click");
              onCtaClick?.();
            }}
            className="dial-tactile dial-focus-ring cursor-pointer rounded-[var(--dial-radius-sm)] border border-[var(--dial-border-strong)] bg-[var(--dial-surface-elevated)] px-2.5 py-1 font-[family-name:var(--dial-font-mono)] text-[11px] font-semibold text-[var(--dial-fg)] hover:border-[var(--dial-accent)]"
          >
            {ctaLabel}
          </button>
        )}
        {dismissible && (
          <button
            type="button"
            aria-label="Dismiss announcement"
            onClick={() => {
              playSound("click");
              setDismissed(true);
              onDismiss?.();
            }}
            className="dial-focus-ring inline-flex h-6 w-6 cursor-pointer items-center justify-center rounded-[var(--dial-radius-sm)] text-[var(--dial-muted)] hover:bg-[var(--dial-recessed)] hover:text-[var(--dial-fg)]"
          >
            <CloseIcon size={13} />
          </button>
        )}
      </div>
    </div>
  );
}
