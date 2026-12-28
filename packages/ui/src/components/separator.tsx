/**
 * @registry
 * name="separator"
 * type="ui"
 * title="Separator"
 * description="Etched machined hairline divider with optional center section legend."
 * dependencies="@base-ui/react"
 */

import * as React from "react";
import { Separator as BaseSeparator } from "@base-ui/react/separator";
import { cn } from "../lib/cn";

export interface SeparatorProps extends React.ComponentPropsWithoutRef<typeof BaseSeparator> {
  label?: string;
}

export const Separator = React.forwardRef<HTMLDivElement, SeparatorProps>(
  ({ className, orientation = "horizontal", label, ...props }, ref) => {
    if (label && orientation === "horizontal") {
      return (
        <div className={cn("flex items-center gap-3", className)}>
          <BaseSeparator
            ref={ref}
            orientation="horizontal"
            className="h-px flex-1 bg-[var(--dial-border)]"
            {...props}
          />
          <span className="dial-etched shrink-0">{label}</span>
          <span aria-hidden="true" className="h-px flex-1 bg-[var(--dial-border)]" />
        </div>
      );
    }

    return (
      <BaseSeparator
        ref={ref}
        orientation={orientation}
        className={cn(
          "shrink-0 bg-[var(--dial-border)]",
          orientation === "horizontal" ? "h-px w-full" : "h-full w-px",
          className,
        )}
        {...props}
      />
    );
  },
);
Separator.displayName = "Separator";
