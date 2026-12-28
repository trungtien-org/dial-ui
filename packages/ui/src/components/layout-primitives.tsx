/**
 * @registry
 * name="layout-primitives"
 * type="ui"
 * title="AspectRatio & EmptyState"
 * description="Calibrated AspectRatio instrument viewport and EmptyState diagnostic bay placeholder with CTA slot."
 * dependencies="clsx,tailwind-merge"
 */

import * as React from "react";
import { RadarIcon } from "../icons/DialIcon";
import { cn } from "../lib/cn";

export interface AspectRatioProps extends React.HTMLAttributes<HTMLDivElement> {
  ratio?: number;
}

export function AspectRatio({
  ratio = 16 / 9,
  className,
  style,
  children,
  ...props
}: AspectRatioProps) {
  return (
    <div
      className={cn("relative w-full overflow-hidden rounded-[var(--dial-radius)]", className)}
      style={{ aspectRatio: String(ratio), ...style }}
      {...props}
    >
      {children}
    </div>
  );
}

export interface EmptyStateProps extends React.HTMLAttributes<HTMLDivElement> {
  icon?: React.ReactNode;
  code?: string;
  title: string;
  description?: string;
  action?: React.ReactNode;
}

export function EmptyState({
  icon,
  code = "BAY-EMPTY",
  title,
  description,
  action,
  className,
  ...props
}: EmptyStateProps) {
  return (
    <div
      className={cn(
        "dial-recessed flex flex-col items-center justify-center gap-2.5 border border-dashed border-[var(--dial-border-strong)] px-6 py-8 text-center",
        className,
      )}
      {...props}
    >
      <div className="flex h-11 w-11 items-center justify-center rounded-full border border-[var(--dial-border-strong)] bg-[var(--dial-surface)] text-[var(--dial-muted)] shadow-[var(--dial-shadow)]">
        {icon ?? <RadarIcon size={20} />}
      </div>
      <span className="dial-etched">{code}</span>
      <h4 className="font-[family-name:var(--dial-font-display)] text-sm font-semibold text-[var(--dial-fg)]">
        {title}
      </h4>
      {description && (
        <p className="max-w-sm text-xs text-[var(--dial-muted)] leading-relaxed">{description}</p>
      )}
      {action && <div className="pt-1">{action}</div>}
    </div>
  );
}
