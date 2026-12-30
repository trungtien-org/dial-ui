/**
 * @registry
 * name="copy-field"
 * type="ui"
 * title="CopyField"
 * description="One-tap hardware serial, patch preset, or CLI command copy field with recessed monospace readout and accessible live confirmation."
 * dependencies="clsx,tailwind-merge"
 */

import * as React from "react";
import { CheckIcon, CopyIcon } from "../icons/DialIcon";
import { cn } from "../lib/cn";
import { useDial } from "../provider/DialProvider";

export interface CopyFieldProps extends Omit<React.HTMLAttributes<HTMLDivElement>, "onCopy"> {
  value: string;
  /** Optional prefix badge (e.g. "SN", "PRESET", "CLI") */
  label?: string;
  copyLabel?: string;
  copiedLabel?: string;
  /** Render inside a dark OLED/CRT screen surface */
  screen?: boolean;
  onCopy?: (value: string) => void;
}

export function CopyField({
  value,
  label,
  copyLabel = "COPY",
  copiedLabel = "COPIED",
  screen = false,
  onCopy,
  className,
  ...props
}: CopyFieldProps) {
  const { playSound } = useDial();
  const [copied, setCopied] = React.useState(false);
  const timerRef = React.useRef<number | null>(null);

  React.useEffect(() => {
    return () => {
      if (timerRef.current !== null && typeof window !== "undefined") {
        window.clearTimeout(timerRef.current);
      }
    };
  }, []);

  const handleCopy = () => {
    if (typeof navigator !== "undefined" && navigator.clipboard?.writeText) {
      void navigator.clipboard.writeText(value).catch(() => {});
    }
    playSound("click");
    setCopied(true);
    onCopy?.(value);
    if (typeof window !== "undefined") {
      if (timerRef.current !== null) window.clearTimeout(timerRef.current);
      timerRef.current = window.setTimeout(() => setCopied(false), 1600);
    }
  };

  return (
    <div
      className={cn(
        "flex min-w-0 items-center justify-between gap-2 p-1.5 pl-3",
        screen ? "dial-screen" : "dial-recessed",
        className,
      )}
      {...props}
    >
      <div className="flex min-w-0 flex-1 items-center gap-2">
        {label && (
          <span
            className={cn(
              "shrink-0 font-[family-name:var(--dial-font-mono)] text-[11px] font-bold tracking-[0.08em] uppercase",
              screen ? "text-[var(--dial-screen-accent)]" : "text-[var(--dial-muted)]",
            )}
          >
            {label}
          </span>
        )}
        <code
          className={cn(
            "dial-tabular min-w-0 flex-1 truncate font-[family-name:var(--dial-font-mono)] text-xs font-semibold",
            screen ? "text-[var(--dial-screen-fg)]" : "text-[var(--dial-fg)]",
          )}
          title={value}
        >
          {value}
        </code>
      </div>

      <button
        type="button"
        onClick={handleCopy}
        aria-label={copied ? copiedLabel : `${copyLabel} ${label ?? "value"}`}
        className={cn(
          "dial-btn dial-tactile dial-focus-ring inline-flex h-8 shrink-0 cursor-pointer items-center gap-1.5 rounded-[var(--dial-recessed-inner-radius)] border px-2.5 font-[family-name:var(--dial-font-mono)] text-[11px] font-bold tracking-[0.06em] uppercase",
          copied
            ? "border-[var(--dial-success)] bg-[var(--dial-success)] text-[var(--dial-success-fg)]"
            : "border-[var(--dial-border-strong)] bg-[var(--dial-surface-elevated)] text-[var(--dial-fg)] hover:border-[var(--dial-accent)]",
        )}
        style={{ borderRadius: "var(--dial-recessed-inner-radius)" }}
      >
        {copied ? <CheckIcon size={12} /> : <CopyIcon size={12} />}
        <span>{copied ? copiedLabel : copyLabel}</span>
      </button>

      <span className="sr-only" aria-live="polite">
        {copied ? `${value} copied` : ""}
      </span>
    </div>
  );
}
