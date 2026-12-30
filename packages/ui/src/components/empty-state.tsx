/**
 * @registry
 * name="empty-state"
 * type="ui"
 * title="EmptyState"
 * description="Clean hardware standby empty state surface with status semantics, technical icon bezel, and optional action controls."
 * dependencies="clsx,tailwind-merge"
 */

import * as React from "react";
import { OscilloscopeIcon } from "../icons/DialIcon";
import { cn } from "../lib/cn";

export interface EmptyStateProps extends React.HTMLAttributes<HTMLDivElement> {
  title: string;
  description?: string;
  /** Optional etched standby telemetry code (e.g. "STANDBY · NO SIGNAL") */
  code?: string;
  icon?: React.ReactNode;
  action?: React.ReactNode;
  secondaryAction?: React.ReactNode;
}

export function EmptyState({
  title,
  description,
  code = "STANDBY · IDLE",
  icon,
  action,
  secondaryAction,
  className,
  ...props
}: EmptyStateProps) {
  return (
    <div
      role="status"
      aria-live="polite"
      className={cn(
        "flex w-full flex-col items-center justify-center gap-3 rounded-[var(--dial-panel-radius)] border border-dashed border-[var(--dial-border-strong)] bg-[var(--dial-recessed)]/50 px-6 py-8 text-center",
        className,
      )}
      {...props}
    >
      <div
        aria-hidden="true"
        className="flex h-11 w-11 items-center justify-center rounded-[var(--dial-radius-sm)] border border-[var(--dial-border-strong)] bg-[var(--dial-surface-elevated)] text-[var(--dial-muted)] shadow-[var(--dial-shadow)]"
      >
        {icon ?? <OscilloscopeIcon size={20} />}
      </div>

      <div className="flex max-w-md flex-col items-center gap-1">
        {code && <span className="dial-etched">{code}</span>}
        <h3 className="font-[family-name:var(--dial-font-display)] text-base font-bold text-[var(--dial-fg)]">
          {title}
        </h3>
        {description && (
          <p className="text-xs leading-relaxed text-[var(--dial-muted)]">{description}</p>
        )}
      </div>

      {(action || secondaryAction) && (
        <div className="mt-1 flex flex-wrap items-center justify-center gap-2">
          {action}
          {secondaryAction}
        </div>
      )}
    </div>
  );
}
