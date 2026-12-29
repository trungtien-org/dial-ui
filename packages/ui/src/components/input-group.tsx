/**
 * @registry
 * name="input-group"
 * type="ui"
 * title="InputGroup"
 * description="Unified recessed instrument input chassis combining prefix icons, technical unit badges (Hz/dB/V/ms), and inline action buttons."
 * dependencies="clsx,tailwind-merge"
 */

import * as React from "react";
import { cn } from "../lib/cn";

export const InputGroup = React.forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>(
  ({ className, ...props }, ref) => (
    <div
      ref={ref}
      className={cn(
        "dial-recessed flex h-9 w-full items-stretch overflow-hidden focus-within:border-[var(--dial-accent)]",
        className,
      )}
      {...props}
    />
  ),
);
InputGroup.displayName = "InputGroup";

export const InputAddon = React.forwardRef<HTMLSpanElement, React.HTMLAttributes<HTMLSpanElement>>(
  ({ className, ...props }, ref) => (
    <span
      ref={ref}
      className={cn(
        "inline-flex shrink-0 items-center gap-1.5 border-[var(--dial-border)] bg-[var(--dial-surface)] px-2.5 font-[family-name:var(--dial-font-mono)] text-[11px] font-semibold text-[var(--dial-muted)] first:border-r last:border-l",
        className,
      )}
      {...props}
    />
  ),
);
InputAddon.displayName = "InputAddon";

export const InputGroupInput = React.forwardRef<
  HTMLInputElement,
  React.InputHTMLAttributes<HTMLInputElement>
>(({ className, ...props }, ref) => (
  <input
    ref={ref}
    className={cn(
      "dial-tabular min-w-0 flex-1 bg-transparent px-3 text-sm text-[var(--dial-fg)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--dial-accent)] placeholder:text-[var(--dial-muted)]",
      className,
    )}
    {...props}
  />
));
InputGroupInput.displayName = "InputGroupInput";
