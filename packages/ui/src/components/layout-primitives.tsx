/**
 * @registry
 * name="layout-primitives"
 * type="ui"
 * title="AspectRatio & Layout Primitives"
 * description="Calibrated AspectRatio instrument viewport (with re-exported EmptyState diagnostic bay placeholder)."
 * dependencies="clsx,tailwind-merge"
 */

import * as React from "react";
import { cn } from "../lib/cn";
export { EmptyState, type EmptyStateProps } from "./empty-state";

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
