/**
 * @registry
 * name="badge"
 * type="ui"
 * title="Badge"
 * description="Etched faceplate legend and live telemetry status pill."
 * dependencies="class-variance-authority"
 */

import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "../lib/cn";

export const badgeVariants = cva(
  [
    "dial-badge inline-flex items-center gap-1.5 rounded-[var(--dial-radius-sm)] border px-2 py-0.5",
    "font-[family-name:var(--dial-font-mono)] text-[11px] font-semibold uppercase tracking-[0.06em] leading-tight",
  ],
  {
    variants: {
      variant: {
        default: "bg-[var(--dial-recessed)] text-[var(--dial-fg)] border-[var(--dial-border)]",
        accent: "bg-[var(--dial-accent)] text-[var(--dial-accent-fg)] border-[var(--dial-accent)]",
        success: "bg-[var(--dial-success)]/14 text-[var(--dial-success)] border-[var(--dial-success)]/45",
        warning: "bg-[var(--dial-warning)]/14 text-[var(--dial-warning)] border-[var(--dial-warning)]/45",
        danger: "bg-[var(--dial-danger)]/14 text-[var(--dial-danger)] border-[var(--dial-danger)]/45",
        info: "bg-[var(--dial-info)]/14 text-[var(--dial-info)] border-[var(--dial-info)]/45",
        outline: "bg-transparent text-[var(--dial-muted)] border-[var(--dial-border-strong)]",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  },
);

export interface BadgeProps
  extends React.HTMLAttributes<HTMLSpanElement>,
    VariantProps<typeof badgeVariants> {
  dot?: boolean;
}

export const Badge = React.forwardRef<HTMLSpanElement, BadgeProps>(
  ({ className, variant, dot = false, children, ...props }, ref) => (
    <span
      ref={ref}
      data-variant={variant ?? "default"}
      className={cn(badgeVariants({ variant }), className)}
      {...props}
    >
      {dot && (
        <span
          aria-hidden="true"
          className="h-1.5 w-1.5 rounded-full bg-current shadow-[0_0_6px_currentColor]"
        />
      )}
      {children}
    </span>
  ),
);
Badge.displayName = "Badge";
