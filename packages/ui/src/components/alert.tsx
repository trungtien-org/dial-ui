/**
 * @registry
 * name="alert"
 * type="ui"
 * title="Alert"
 * description="Instrument annunciator banner for operational advisories, warnings, and fault notices."
 * dependencies="class-variance-authority"
 */

import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "../lib/cn";

const alertVariants = cva(
  "dial-panel relative flex items-start gap-3 border-l-4 px-4 py-3 text-sm",
  {
    variants: {
      variant: {
        info: "border-l-[var(--dial-info)]",
        success: "border-l-[var(--dial-success)]",
        warning: "border-l-[var(--dial-warning)]",
        danger: "border-l-[var(--dial-danger)]",
      },
    },
    defaultVariants: {
      variant: "info",
    },
  },
);

export interface AlertProps
  extends React.HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof alertVariants> {
  title?: string;
}

export const Alert = React.forwardRef<HTMLDivElement, AlertProps>(
  ({ className, variant, title, children, ...props }, ref) => {
    const dotClass =
      variant === "success"
        ? "bg-[var(--dial-success)] shadow-[0_0_8px_var(--dial-success)]"
        : variant === "warning"
          ? "bg-[var(--dial-warning)] shadow-[0_0_8px_var(--dial-warning)]"
          : variant === "danger"
            ? "bg-[var(--dial-danger)] shadow-[0_0_8px_var(--dial-danger)]"
            : "bg-[var(--dial-info)] shadow-[0_0_8px_var(--dial-info)]";

    return (
      <div ref={ref} role="alert" className={cn(alertVariants({ variant }), className)} {...props}>
        <span aria-hidden="true" className={cn("mt-1.5 h-2 w-2 shrink-0 rounded-full", dotClass)} />
        <div className="min-w-0 flex-1">
          {title && (
            <div className="font-[family-name:var(--dial-font-mono)] text-xs font-semibold uppercase tracking-[0.06em] text-[var(--dial-fg)]">
              {title}
            </div>
          )}
          <div className="mt-0.5 text-sm text-[var(--dial-muted)] leading-relaxed">{children}</div>
        </div>
      </div>
    );
  },
);
Alert.displayName = "Alert";
