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
  const [status, setStatus] = React.useState<"idle" | "copied" | "error">("idle");
  const timerRef = React.useRef<number | null>(null);
  const reqIdRef = React.useRef(0);

  React.useEffect(() => {
    return () => {
      if (timerRef.current !== null && typeof window !== "undefined") {
        window.clearTimeout(timerRef.current);
      }
    };
  }, []);

  const handleCopy = async () => {
    playSound("click");
    const reqId = ++reqIdRef.current;
    if (timerRef.current !== null && typeof window !== "undefined") {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }
    try {
      if (typeof navigator === "undefined" || !navigator.clipboard?.writeText) {
        throw new Error("Clipboard API unavailable");
      }
      await navigator.clipboard.writeText(value);
      if (reqId !== reqIdRef.current) return;
      setStatus("copied");
      onCopy?.(value);
      if (typeof window !== "undefined") {
        timerRef.current = window.setTimeout(() => {
          if (reqId === reqIdRef.current) setStatus("idle");
        }, 1600);
      }
    } catch {
      if (reqId !== reqIdRef.current) return;
      setStatus("error");
    }
  };

  return (
    <div className={cn("flex min-w-0 flex-col gap-1", className)} {...props}>
      <div
        className={cn(
          "flex min-w-0 items-center justify-between gap-2 p-1.5 pl-3",
          screen ? "dial-screen" : "dial-recessed",
        )}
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
              "dial-tabular min-w-0 flex-1 select-all truncate font-[family-name:var(--dial-font-mono)] text-xs font-semibold",
              screen ? "text-[var(--dial-screen-fg)]" : "text-[var(--dial-fg)]",
            )}
            title={value}
          >
            {value}
          </code>
        </div>

        <button
          type="button"
          onClick={() => void handleCopy()}
          aria-label={
            status === "copied"
              ? copiedLabel
              : status === "error"
                ? `Retry ${copyLabel} ${label ?? "value"}`
                : `${copyLabel} ${label ?? "value"}`
          }
          className={cn(
            "dial-btn dial-tactile dial-focus-ring inline-flex h-8 shrink-0 cursor-pointer items-center gap-1.5 rounded-[var(--dial-recessed-inner-radius)] border px-2.5 font-[family-name:var(--dial-font-mono)] text-[11px] font-bold tracking-[0.06em] uppercase",
            status === "copied"
              ? "border-[var(--dial-success)] bg-[var(--dial-success)] text-[var(--dial-success-fg)]"
              : status === "error"
                ? "border-[var(--dial-danger)] bg-[var(--dial-danger)]/15 text-[var(--dial-danger)]"
                : "border-[var(--dial-border-strong)] bg-[var(--dial-surface-elevated)] text-[var(--dial-fg)] hover:border-[var(--dial-accent)]",
          )}
          style={{ borderRadius: "var(--dial-recessed-inner-radius)" }}
        >
          {status === "copied" ? <CheckIcon size={12} /> : <CopyIcon size={12} />}
          <span>
            {status === "copied" ? copiedLabel : status === "error" ? "RETRY" : copyLabel}
          </span>
        </button>
      </div>

      {status === "error" ? (
        <span
          role="alert"
          className="font-[family-name:var(--dial-font-mono)] text-[11px] text-[var(--dial-danger)]"
        >
          Clipboard unavailable — select text to copy manually or retry.
        </span>
      ) : (
        <span className="sr-only" aria-live="polite">
          {status === "copied" ? "Copied to clipboard." : ""}
        </span>
      )}
    </div>
  );
}
