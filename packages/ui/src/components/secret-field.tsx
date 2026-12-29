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
  const [copied, setCopied] = React.useState(false);

  const masked =
    value.length > 8
      ? `${value.slice(0, 6)}${"•".repeat(Math.min(18, value.length - 8))}${value.slice(-4)}`
      : "•".repeat(Math.max(8, value.length));

  const copy = async () => {
    playSound("click");
    try {
      await navigator.clipboard.writeText(value);
    } catch {
      // ignore in headless env
    }
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1500);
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
            aria-label="Copy secret"
            onClick={() => void copy()}
            className="inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded bg-[var(--dial-screen-fg)]/10 text-[var(--dial-screen-fg)] transition hover:bg-[var(--dial-screen-fg)]/20"
          >
            {copied ? <CheckIcon size={13} /> : <CopyIcon size={13} />}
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
    </div>
  );
}
