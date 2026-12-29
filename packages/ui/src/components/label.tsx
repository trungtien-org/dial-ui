/**
 * @registry
 * name="label"
 * type="ui"
 * title="Label"
 * description="Silkscreened faceplate label with optional hardware code legend."
 */

import * as React from "react";
import { cn } from "../lib/cn";

export interface LabelProps extends React.LabelHTMLAttributes<HTMLLabelElement> {
  /** Optional small technical code printed next to the label (e.g. "P-01") */
  code?: string;
}

export const Label = React.forwardRef<HTMLLabelElement, LabelProps>(
  ({ className, code, children, ...props }, ref) => (
    <label
      ref={ref}
      className={cn(
        "inline-flex items-center gap-2 text-xs font-semibold tracking-wide text-[var(--dial-fg)] select-none",
        className,
      )}
      {...props}
    >
      <span>{children}</span>
      {code && (
        <span className="font-[family-name:var(--dial-font-mono)] text-[11px] font-medium uppercase tracking-widest text-[var(--dial-muted)]">
          {code}
        </span>
      )}
    </label>
  ),
);
Label.displayName = "Label";
