/**
 * @registry
 * name="spinner"
 * type="ui"
 * title="Spinner"
 * description="Precision phase-ring radar sweep loading indicator."
 */

import * as React from "react";
import { cn } from "../lib/cn";

export interface SpinnerProps extends React.SVGProps<SVGSVGElement> {
  size?: number;
}

export function Spinner({ size = 20, className, ...props }: SpinnerProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      role="status"
      aria-label="Loading"
      className={cn("animate-spin text-[var(--dial-accent)]", className)}
      {...props}
    >
      <circle
        cx="12"
        cy="12"
        r="9"
        stroke="var(--dial-border-strong)"
        strokeWidth="2.5"
        strokeOpacity="0.4"
      />
      <path
        d="M21 12a9 9 0 0 0-9-9"
        stroke="currentColor"
        strokeWidth="2.5"
        strokeLinecap="round"
      />
    </svg>
  );
}
