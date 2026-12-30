/**
 * @registry
 * name="slider"
 * type="ui"
 * title="Slider"
 * description="Calibrated linear hardware slider built on @base-ui/react with scale ticks and tactile audio."
 * dependencies="@base-ui/react"
 */

import * as React from "react";
import { Slider as BaseSlider } from "@base-ui/react/slider";
import { cn } from "../lib/cn";
import { useDial } from "../provider/DialProvider";

export interface SliderProps extends React.ComponentPropsWithoutRef<typeof BaseSlider.Root> {
  showTicks?: boolean;
}

export const Slider = React.forwardRef<HTMLDivElement, SliderProps>(
  ({ className, showTicks = true, min = 0, max = 100, onValueChange, ...props }, ref) => {
    const { playSound } = useDial();
    const lastStepRef = React.useRef<number | null>(null);

    const handleChange: typeof onValueChange = (val, details) => {
      const numeric = Array.isArray(val) ? val[0] : val;
      const bucket = Math.round(((numeric - min) / Math.max(1, max - min)) * 12);
      if (lastStepRef.current !== bucket) {
        lastStepRef.current = bucket;
        playSound("tick", (numeric - min) / Math.max(1, max - min));
      }
      onValueChange?.(val, details);
    };

    return (
      <BaseSlider.Root
        ref={ref}
        min={min}
        max={max}
        onValueChange={handleChange}
        className={cn("relative flex w-full flex-col gap-1.5 select-none", className)}
        {...props}
      >
        <BaseSlider.Control className="flex h-6 w-full cursor-pointer items-center touch-none">
          <BaseSlider.Track className="relative h-2 w-full rounded-full bg-[var(--dial-track-bg)] shadow-[var(--dial-shadow-inset)]">
            <BaseSlider.Indicator className="h-full rounded-full bg-[var(--dial-accent)]" />
            <BaseSlider.Thumb
              className={cn(
                "dial-tactile-handle block h-5 w-3.5 rounded-[3px] border border-[var(--dial-border-strong)]",
                "bg-[var(--dial-surface-elevated)] shadow-[0_2px_4px_rgba(0,0,0,0.3)]",
                "after:absolute after:inset-y-1 after:left-1/2 after:w-px after:-translate-x-1/2 after:bg-[var(--dial-accent)]",
                "dial-focus-ring",
              )}
            />
          </BaseSlider.Track>
        </BaseSlider.Control>
        {showTicks && (
          <div aria-hidden="true" className="flex justify-between px-1">
            {Array.from({ length: 11 }).map((_, idx) => (
              <span
                key={idx}
                className={cn(
                  "w-px bg-[var(--dial-border-strong)]",
                  idx % 5 === 0 ? "h-2 opacity-85" : "h-1 opacity-45",
                )}
              />
            ))}
          </div>
        )}
      </BaseSlider.Root>
    );
  },
);
Slider.displayName = "Slider";
