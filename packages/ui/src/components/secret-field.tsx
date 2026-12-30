/**
 * @registry
 * name="secret-field"
 * type="ui"
 * title="SecretField"
 * description="Masked hardware API key / credential bay with reveal toggle, one-click copy feedback, and optional key rotation trigger."
 * dependencies="clsx,tailwind-merge"
 */

import * as React from "react";
import { CheckIcon, CopyIcon, EyeIcon, EyeOffIcon, KeyIcon, RefreshIcon } from "../icons/DialIcon";
import { cn } from "../lib/cn";
import { useDial } from "../provider/DialProvider";

export interface SecretFieldProps extends React.HTMLAttributes<HTMLDivElement> {
  value: string;
  label?: string;
  onRotate?: () => void;
}

export function SecretField({
  value,
  label = "API CREDENTIAL",
  onRotate,
  className,
  ...props
}: SecretFieldProps) {
  const { playSound } = useDial();
  const [revealed, setRevealed] = React.useState(false);
  const [copyStatus, setCopyStatus] = React.useState<"idle" | "copied" | "error">("idle");
  const timerRef = React.useRef<number | null>(null);
  const reqIdRef = React.useRef(0);

  React.useEffect(() => {
    return () => {
      if (timerRef.current !== null && typeof window !== "undefined") {
        window.clearTimeout(timerRef.current);
      }
    };
  }, []);

  const masked =
    value.length > 8
      ? `${value.slice(0, 6)}${"•".repeat(Math.min(18, value.length - 8))}${value.slice(-4)}`
      : "•".repeat(Math.max(8, value.length));

  const copy = async () => {
    playSound("click");
    const reqId = ++reqIdRef.current;
    if (timerRef.current !== null && typeof window !== "undefined") {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }
    try {
      if (typeof navigator === "undefined" || !navigator.clipboard?.writeText) {
        throw new Error("Clipboard unavailable");
      }
      await navigator.clipboard.writeText(value);
      if (reqId !== reqIdRef.current) return;
      setCopyStatus("copied");
      if (typeof window !== "undefined") {
        timerRef.current = window.setTimeout(() => {
          if (reqId === reqIdRef.current) setCopyStatus("idle");
        }, 1500);
      }
    } catch {
      if (reqId !== reqIdRef.current) return;
      setCopyStatus("error");
    }
  };

  return (
    <div className={cn("flex flex-col gap-1.5", className)} {...props}>
      {label && (
        <span className="dial-etched flex items-center gap-1.5">
          <KeyIcon size={11} />
          {label}
        </span>
      )}
      <div className="dial-screen flex items-center justify-between gap-2 px-3 py-2">
        <code className="truncate text-xs font-semibold tracking-wider">
          {revealed ? value : masked}
        </code>
        <div className="flex shrink-0 items-center gap-1">
          <button
            type="button"
            aria-label={revealed ? "Hide secret" : "Reveal secret"}
            onClick={() => {
              playSound("detent", revealed ? 0.3 : 0.75);
              setRevealed((r) => !r);
            }}
            className="inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded bg-[var(--dial-screen-fg)]/10 text-[var(--dial-screen-fg)] transition hover:bg-[var(--dial-screen-fg)]/20"
          >
            {revealed ? <EyeOffIcon size={13} /> : <EyeIcon size={13} />}
          </button>
          <button
            type="button"
            aria-label={
              copyStatus === "copied"
                ? "Secret copied"
                : copyStatus === "error"
                  ? "Retry copy secret"
                  : "Copy secret"
            }
            onClick={() => void copy()}
            className="inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded bg-[var(--dial-screen-fg)]/10 text-[var(--dial-screen-fg)] transition hover:bg-[var(--dial-screen-fg)]/20"
          >
            {copyStatus === "copied" ? <CheckIcon size={13} /> : <CopyIcon size={13} />}
          </button>
          {onRotate && (
            <button
              type="button"
              aria-label="Rotate key"
              onClick={() => {
                playSound("toggle-on");
                onRotate();
              }}
              className="inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded bg-[var(--dial-screen-fg)]/10 text-[var(--dial-screen-fg)] transition hover:bg-[var(--dial-screen-fg)]/20"
            >
              <RefreshIcon size={13} />
            </button>
          )}
        </div>
      </div>
      {copyStatus === "error" ? (
        <span
          role="alert"
          className="font-[family-name:var(--dial-font-mono)] text-[11px] text-[var(--dial-danger)]"
        >
          Clipboard unavailable — reveal to copy manually or retry.
        </span>
      ) : (
        <span className="sr-only" aria-live="polite">
          {copyStatus === "copied" ? "Credential copied to clipboard." : ""}
        </span>
      )}
    </div>
  );
}
