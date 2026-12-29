/**
 * @registry
 * name="led-indicator"
 * type="block"
 * title="LedIndicator"
 * description="Recessed anodized bezel LED lamp with diffuse radial glow and optional pulse state."
 */

import * as React from "react";
import { cn } from "../lib/cn";

export interface LedIndicatorProps extends React.HTMLAttributes<HTMLDivElement> {
  on?: boolean;
  color?: "green" | "amber" | "red" | "cyan" | "blue" | "accent";
  pulse?: boolean;
  label?: string;
  size?: "sm" | "md" | "lg";
}

const COLOR_STYLES: Record<NonNullable<LedIndicatorProps["color"]>, string> = {
  green: "bg-[var(--dial-success)] shadow-[0_0_10px_var(--dial-success)]",
  amber: "bg-[var(--dial-warning)] shadow-[0_0_10px_var(--dial-warning)]",
  red: "bg-[var(--dial-danger)] shadow-[0_0_10px_var(--dial-danger)]",
  cyan: "bg-[var(--dial-info)] shadow-[0_0_10px_var(--dial-info)]",
  blue: "bg-[var(--dial-accent-2)] shadow-[0_0_10px_var(--dial-accent-2)]",
  accent: "bg-[var(--dial-accent)] shadow-[0_0_10px_var(--dial-accent)]",
};

export function LedIndicator({
  on = true,
  color = "green",
  pulse = false,
  label,
  size = "md",
  className,
  ...props
}: LedIndicatorProps) {
  const dotSize = size === "sm" ? "h-2 w-2" : size === "lg" ? "h-3.5 w-3.5" : "h-2.5 w-2.5";

  return (
    <div className={cn("inline-flex items-center gap-2 select-none", className)} {...props}>
      <span className="inline-flex items-center justify-center rounded-full border border-[var(--dial-border-strong)] bg-[var(--dial-recessed)] p-1 shadow-inner">
        <span
          aria-hidden="true"
          className={cn(
            "block rounded-full transition-[background-color,box-shadow,opacity]",
            dotSize,
            on ? COLOR_STYLES[color] : "bg-[var(--dial-border-strong)]/40",
            on && pulse && "animate-pulse",
          )}
        />
      </span>
      {label && <span className="dial-etched">{label}</span>}
    </div>
  );
}
