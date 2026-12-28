/**
 * @registry
 * name="kbd"
 * type="ui"
 * title="Kbd"
 * description="Sculpted mechanical keycap shortcut indicator."
 */

import * as React from "react";
import { cn } from "../lib/cn";

export const Kbd = React.forwardRef<HTMLElement, React.HTMLAttributes<HTMLElement>>(
  ({ className, ...props }, ref) => (
    <kbd
      ref={ref}
      className={cn(
        "inline-flex min-h-6 min-w-6 items-center justify-center rounded-[var(--dial-radius-sm)] border border-[var(--dial-border-strong)] bg-[var(--dial-surface-elevated)] px-1.5 py-0.5",
        "font-[family-name:var(--dial-font-mono)] text-[11px] font-semibold text-[var(--dial-fg)]",
        "shadow-[inset_0_1px_0_var(--dial-bevel-light),0_2px_0_var(--dial-border-strong)]",
        className,
      )}
      {...props}
    />
  ),
);
Kbd.displayName = "Kbd";
