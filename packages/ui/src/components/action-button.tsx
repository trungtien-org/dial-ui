/**
 * @registry
 * name="action-button"
 * type="ui"
 * title="ActionButton & HoldButton"
 * description="Stateful industrial ActionButton (idle -> loading -> success/error) and hardware safety HoldButton with circular/linear press-and-hold interlock."
 * dependencies="clsx,tailwind-merge"
 */

import * as React from "react";
import { CheckIcon, CloseIcon } from "../icons/DialIcon";
import { cn } from "../lib/cn";
import { useDial } from "../provider/DialProvider";
import { Spinner } from "./spinner";

export type ActionButtonStatus = "idle" | "loading" | "success" | "error";

export interface ActionButtonProps
  extends Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, "onClick"> {
  status?: ActionButtonStatus;
  onAction?: () => void | Promise<void>;
  idleLabel?: React.ReactNode;
  loadingLabel?: React.ReactNode;
  successLabel?: React.ReactNode;
  errorLabel?: React.ReactNode;
  resetAfterMs?: number;
  variant?: "primary" | "hardware" | "danger";
}

export function ActionButton({
  status: controlledStatus,
  onAction,
  idleLabel,
  loadingLabel = "CALIBRATING...",
  successLabel = "LOCKED",
  errorLabel = "FAULT",
  resetAfterMs = 1800,
  variant = "primary",
  className,
  children,
  disabled,
  ...props
}: ActionButtonProps) {
  const { playSound } = useDial();
  const [internalStatus, setInternalStatus] = React.useState<ActionButtonStatus>("idle");
  const timerRef = React.useRef<number | null>(null);
  const status = controlledStatus ?? internalStatus;

  React.useEffect(() => {
    return () => {
      if (timerRef.current) window.clearTimeout(timerRef.current);
    };
  }, []);

  const handleClick = async () => {
    if (status === "loading" || disabled) return;
    playSound("click");
    if (controlledStatus !== undefined) {
      await onAction?.();
      return;
    }
    setInternalStatus("loading");
    try {
      await onAction?.();
      setInternalStatus("success");
      playSound("toggle-on");
    } catch {
      setInternalStatus("error");
      playSound("toggle-off");
    }
    if (resetAfterMs > 0) {
      timerRef.current = window.setTimeout(() => setInternalStatus("idle"), resetAfterMs);
    }
  };

  const baseTone =
    status === "success"
      ? "bg-[var(--dial-success)] text-white border-[var(--dial-success)]"
      : status === "error"
        ? "bg-[var(--dial-danger)] text-white border-[var(--dial-danger)]"
        : variant === "primary"
          ? "bg-[var(--dial-accent)] text-[var(--dial-accent-fg)] border-[var(--dial-accent)]"
          : variant === "danger"
            ? "bg-[var(--dial-danger)] text-white border-[var(--dial-danger)]"
            : "bg-[var(--dial-surface-elevated)] text-[var(--dial-fg)] border-[var(--dial-border-strong)]";

  const ledClass =
    status === "loading"
      ? "bg-[var(--dial-warning)] animate-pulse shadow-[0_0_8px_var(--dial-warning)]"
      : status === "success"
        ? "bg-white shadow-[0_0_8px_rgba(255,255,255,0.85)]"
        : status === "error"
          ? "bg-white animate-pulse"
          : "bg-current opacity-60";

  return (
    <button
      type="button"
      disabled={disabled || status === "loading"}
      onClick={() => void handleClick()}
      className={cn(
        "dial-tactile dial-focus-ring inline-flex h-9 cursor-pointer items-center justify-center gap-2 rounded-[var(--dial-radius-sm)] border px-4 font-[family-name:var(--dial-font-mono)] text-xs font-semibold tracking-[0.06em] uppercase shadow-[inset_0_1px_0_rgba(255,255,255,0.22),var(--dial-shadow)] disabled:cursor-not-allowed disabled:opacity-65",
        baseTone,
        className,
      )}
      {...props}
    >
      {status === "loading" ? (
        <Spinner size={14} />
      ) : status === "success" ? (
        <CheckIcon size={14} />
      ) : status === "error" ? (
        <CloseIcon size={14} />
      ) : (
        <span aria-hidden="true" className={cn("h-2 w-2 rounded-full", ledClass)} />
      )}
      <span>
        {status === "loading"
          ? loadingLabel
          : status === "success"
            ? successLabel
            : status === "error"
              ? errorLabel
              : (children ?? idleLabel ?? "EXECUTE")}
      </span>
    </button>
  );
}

export interface HoldButtonProps
  extends Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, "onClick"> {
  /** Hold duration in milliseconds */
  durationMs?: number;
  onConfirm?: () => void;
  confirmLabel?: string;
  variant?: "hardware" | "danger";
}

export function HoldButton({
  durationMs = 1200,
  onConfirm,
  confirmLabel = "CONFIRMED",
  variant = "danger",
  className,
  children = "HOLD TO PURGE",
  disabled,
  ...props
}: HoldButtonProps) {
  const { playSound } = useDial();
  const [progress, setProgress] = React.useState(0);
  const [confirmed, setConfirmed] = React.useState(false);
  const rafRef = React.useRef<number | null>(null);
  const startRef = React.useRef<number>(0);
  const lastStepRef = React.useRef<number>(0);

  const stopHold = React.useCallback(() => {
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    setProgress(0);
    lastStepRef.current = 0;
  }, []);

  const startHold = React.useCallback(() => {
    if (disabled) return;
    setConfirmed(false);
    startRef.current = performance.now();
    lastStepRef.current = 0;
    playSound("detent", 0.25);

    const tick = (now: number) => {
      const elapsed = now - startRef.current;
      const pct = Math.min(1, elapsed / durationMs);
      setProgress(pct);

      const quarter = Math.floor(pct * 5);
      if (quarter > lastStepRef.current && pct < 1) {
        lastStepRef.current = quarter;
        playSound("detent", 0.25 + pct * 0.65);
      }

      if (pct >= 1) {
        rafRef.current = null;
        setConfirmed(true);
        playSound("toggle-on");
        onConfirm?.();
        window.setTimeout(() => {
          setConfirmed(false);
          setProgress(0);
        }, 1500);
        return;
      }
      rafRef.current = requestAnimationFrame(tick);
    };

    rafRef.current = requestAnimationFrame(tick);
  }, [disabled, durationMs, onConfirm, playSound]);

  React.useEffect(() => () => stopHold(), [stopHold]);

  const fillColor =
    variant === "danger" ? "bg-[var(--dial-danger)]" : "bg-[var(--dial-accent)]";

  return (
    <button
      type="button"
      disabled={disabled}
      onPointerDown={startHold}
      onPointerUp={stopHold}
      onPointerLeave={stopHold}
      onPointerCancel={stopHold}
      onKeyDown={(e) => {
        if ((e.key === " " || e.key === "Enter") && !e.repeat) {
          e.preventDefault();
          startHold();
        }
      }}
      onKeyUp={(e) => {
        if (e.key === " " || e.key === "Enter") {
          e.preventDefault();
          stopHold();
        }
      }}
      aria-label={typeof children === "string" ? children : "Hold to confirm"}
      className={cn(
        "dial-focus-ring relative inline-flex h-10 select-none cursor-pointer items-center justify-center overflow-hidden rounded-[var(--dial-radius-sm)] border border-[var(--dial-border-strong)] bg-[var(--dial-surface-elevated)] px-4 font-[family-name:var(--dial-font-mono)] text-xs font-bold tracking-[0.08em] text-[var(--dial-fg)] uppercase shadow-[var(--dial-shadow)] disabled:opacity-45",
        confirmed && "border-[var(--dial-success)] bg-[var(--dial-success)] text-white",
        className,
      )}
      {...props}
    >
      {!confirmed && (
        <span
          aria-hidden="true"
          className={cn("absolute inset-y-0 left-0 opacity-28 transition-none", fillColor)}
          style={{ width: `${Math.round(progress * 100)}%` }}
        />
      )}
      <span className="relative z-10 flex items-center gap-2">
        {confirmed ? (
          <>
            <CheckIcon size={14} />
            <span>{confirmLabel}</span>
          </>
        ) : (
          <>
            <span
              aria-hidden="true"
              className={cn(
                "h-2 w-2 rounded-full",
                progress > 0 ? fillColor : "bg-[var(--dial-border-strong)]",
              )}
            />
            <span>{children}</span>
            {progress > 0 && (
              <span className="dial-tabular text-[10px] opacity-80">
                {Math.round(progress * 100)}%
              </span>
            )}
          </>
        )}
      </span>
    </button>
  );
}
