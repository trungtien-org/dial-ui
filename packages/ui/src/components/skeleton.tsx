/**
 * @registry
 * name="skeleton"
 * type="ui"
 * title="Skeleton"
 * description="Calibrated anodized loading placeholder block."
 */

import * as React from "react";
import { cn } from "../lib/cn";

export function Skeleton({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      aria-hidden="true"
      className={cn(
        "animate-pulse rounded-[var(--dial-radius-sm)] bg-[var(--dial-recessed)] border border-[var(--dial-border)]/60",
        className,
      )}
      {...props}
    />
  );
}
