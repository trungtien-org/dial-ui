/**
 * @registry
 * name="progress"
 * type="ui"
 * title="Progress"
 * description="Calibrated linear or segmented bar gauge built on @base-ui/react."
 * dependencies="@base-ui/react"
 */

import * as React from "react";
import { Progress as BaseProgress } from "@base-ui/react/progress";
import { cn } from "../lib/cn";

export interface ProgressProps extends React.ComponentPropsWithoutRef<typeof BaseProgress.Root> {
  label?: string;
  showValue?: boolean;
  segmented?: boolean;
  tone?: "accent" | "success" | "warning" | "danger";
}

export const Progress = React.forwardRef<HTMLDivElement, ProgressProps>(
  (
    {
      className,
      value = 0,
      max = 100,
      label,
      showValue = false,
      segmented = false,
      tone = "accent",
      ...props
    },
    ref,
  ) => {
    const pct = Math.max(0, Math.min(100, ((value ?? 0) / Math.max(1, max)) * 100));
    const toneBg =
      tone === "success"
        ? "bg-[var(--dial-success)]"
        : tone === "warning"
          ? "bg-[var(--dial-warning)]"
          : tone === "danger"
            ? "bg-[var(--dial-danger)]"
            : "bg-[var(--dial-accent)]";

    return (
      <BaseProgress.Root
        ref={ref}
        value={value}
        max={max}
        className={cn("flex w-full flex-col gap-1.5", className)}
        {...props}
      >
        {(label || showValue) && (
          <div className="flex items-center justify-between gap-2 text-xs">
            {label && <BaseProgress.Label className="dial-etched">{label}</BaseProgress.Label>}
            {showValue && (
              <span className="font-[family-name:var(--dial-font-mono)] text-xs font-semibold text-[var(--dial-fg)] dial-tabular">
                {Math.round(pct)}%
              </span>
            )}
          </div>
        )}
        <BaseProgress.Track className="dial-recessed relative h-2.5 w-full overflow-hidden">
          {segmented ? (
            <div className="grid h-full w-full grid-cols-20 gap-0.5 p-0.5">
              {Array.from({ length: 20 }).map((_, idx) => {
                const active = (idx + 1) * 5 <= pct + 0.1;
                return (
                  <span
                    key={idx}
                    className={cn(
                      "h-full rounded-[2px] transition-colors",
                      active ? toneBg : "bg-[var(--dial-border)]/45",
                    )}
                  />
                );
              })}
            </div>
          ) : (
            <BaseProgress.Indicator
              className={cn("h-full transition-[width] duration-200", toneBg)}
              style={{ width: `${pct}%` }}
            />
          )}
        </BaseProgress.Track>
      </BaseProgress.Root>
    );
  },
);
Progress.displayName = "Progress";
