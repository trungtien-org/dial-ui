/**
 * @registry
 * name="inline-edit"
 * type="ui"
 * title="InlineEdit"
 * description="In-place engraved faceplate label editor with Enter save, Escape cancel, and mobile-safe typography."
 * dependencies="clsx,tailwind-merge"
 */

import * as React from "react";
import { CheckIcon, CloseIcon } from "../icons/DialIcon";
import { cn } from "../lib/cn";
import { useDial } from "../provider/DialProvider";

export interface InlineEditProps
  extends Omit<React.HTMLAttributes<HTMLDivElement>, "onChange"> {
  value?: string;
  defaultValue?: string;
  onSave?: (nextValue: string) => void;
  /** Etched prefix legend (e.g. "CH 01") */
  prefix?: string;
  placeholder?: string;
  maxLength?: number;
  disabled?: boolean;
  label?: string;
}

export function InlineEdit({
  value: controlledValue,
  defaultValue = "BUS A · MASTER",
  onSave,
  prefix,
  placeholder = "Enter faceplate label",
  maxLength = 40,
  disabled = false,
  label = "Edit engraved label",
  className,
  ...props
}: InlineEditProps) {
  const { playSound } = useDial();
  const [uncontrolled, setUncontrolled] = React.useState(defaultValue);
  const current = controlledValue !== undefined ? controlledValue : uncontrolled;

  const [editing, setEditing] = React.useState(false);
  const [draft, setDraft] = React.useState(current);
  const inputRef = React.useRef<HTMLInputElement | null>(null);

  React.useEffect(() => {
    if (!editing) setDraft(current);
  }, [current, editing]);

  React.useEffect(() => {
    if (editing) {
      inputRef.current?.focus();
      inputRef.current?.select();
    }
  }, [editing]);

  const beginEdit = () => {
    if (disabled) return;
    setDraft(current);
    setEditing(true);
    playSound("click");
  };

  const commit = () => {
    const trimmed = draft.trim();
    const next = trimmed.length > 0 ? trimmed : current;
    if (controlledValue === undefined) setUncontrolled(next);
    if (next !== current) {
      onSave?.(next);
      playSound("detent", 0.72);
    } else {
      playSound("click");
    }
    setEditing(false);
  };

  const cancel = () => {
    setDraft(current);
    setEditing(false);
    playSound("tick", 0.3);
  };

  if (editing) {
    return (
      <div className={cn("inline-flex min-w-0 max-w-full items-center gap-1.5", className)} {...props}>
        <div className="dial-recessed flex h-9 min-w-0 flex-1 items-center gap-2 px-2.5 focus-within:border-[var(--dial-accent)] focus-within:ring-2 focus-within:ring-[var(--dial-accent)]">
          {prefix && (
            <span className="shrink-0 font-[family-name:var(--dial-font-mono)] text-[11px] font-bold tracking-[0.08em] text-[var(--dial-muted)] uppercase">
              {prefix}
            </span>
          )}
          <input
            ref={inputRef}
            type="text"
            aria-label={label}
            value={draft}
            maxLength={maxLength}
            placeholder={placeholder}
            onChange={(e) => setDraft(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault();
                commit();
              } else if (e.key === "Escape") {
                e.preventDefault();
                cancel();
              }
            }}
            className="min-w-0 flex-1 bg-transparent font-[family-name:var(--dial-font-mono)] text-base sm:text-sm font-semibold text-[var(--dial-fg)] outline-0 focus-visible:outline-transparent"
          />
        </div>
        <button
          type="button"
          aria-label="Save label"
          onClick={commit}
          className="dial-btn dial-tactile-chip dial-focus-ring inline-flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-[var(--dial-radius-sm)] border border-[var(--dial-accent)] bg-[var(--dial-accent)] text-[var(--dial-accent-fg)]"
        >
          <CheckIcon size={14} />
        </button>
        <button
          type="button"
          aria-label="Cancel edit"
          onClick={cancel}
          className="dial-btn dial-tactile-chip dial-focus-ring inline-flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-[var(--dial-radius-sm)] border border-[var(--dial-border-strong)] bg-[var(--dial-surface-elevated)] text-[var(--dial-muted)] hover:text-[var(--dial-fg)]"
        >
          <CloseIcon size={14} />
        </button>
      </div>
    );
  }

  return (
    <div className={cn("inline-flex min-w-0 max-w-full items-center", className)} {...props}>
      <button
        type="button"
        disabled={disabled}
        onClick={beginEdit}
        aria-label={`${label}: ${current}`}
        className="dial-focus-ring group inline-flex h-9 min-w-0 max-w-full cursor-pointer items-center gap-2 rounded-[var(--dial-radius-sm)] border border-[var(--dial-border-strong)] bg-[var(--dial-surface)]/80 px-3 text-left transition-colors hover:border-[var(--dial-accent)] hover:bg-[var(--dial-surface-elevated)] disabled:cursor-not-allowed disabled:opacity-45"
      >
        {prefix && (
          <span className="shrink-0 font-[family-name:var(--dial-font-mono)] text-[11px] font-bold tracking-[0.08em] text-[var(--dial-muted)] uppercase">
            {prefix}
          </span>
        )}
        <span className="truncate font-[family-name:var(--dial-font-mono)] text-xs font-bold tracking-[0.04em] text-[var(--dial-fg)]">
          {current || placeholder}
        </span>
        <span className="inline-flex shrink-0 items-center gap-1 font-[family-name:var(--dial-font-mono)] text-[11px] font-semibold text-[var(--dial-muted)] group-hover:text-[var(--dial-accent)]">
          <svg
            aria-hidden="true"
            viewBox="0 0 14 14"
            className="h-3 w-3"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M9.5 2.5L11.5 4.5L4.5 11.5H2.5V9.5L9.5 2.5Z" />
          </svg>
          EDIT
        </span>
      </button>
    </div>
  );
}
