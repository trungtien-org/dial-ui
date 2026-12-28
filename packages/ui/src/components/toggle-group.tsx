/**
 * @registry
 * name="toggle-group"
 * type="ui"
 * title="ToggleGroup"
 * description="Interlocked hardware push-button bank powered by @base-ui/react."
 * dependencies="@base-ui/react"
 */

import * as React from "react";
import { ToggleGroup as BaseToggleGroup } from "@base-ui/react/toggle-group";
import { Toggle as BaseToggle } from "@base-ui/react/toggle";
import { cn } from "../lib/cn";
import { useDial } from "../provider/DialProvider";

export const ToggleGroup = React.forwardRef<
  HTMLDivElement,
  React.ComponentPropsWithoutRef<typeof BaseToggleGroup>
>(({ className, onValueChange, ...props }, ref) => {
  const { playSound } = useDial();

  return (
    <BaseToggleGroup
      ref={ref}
      onValueChange={(value, details) => {
        playSound("detent", 0.72);
        onValueChange?.(value, details);
      }}
      className={cn("dial-recessed inline-flex flex-wrap items-center gap-1 p-1", className)}
      {...props}
    />
  );
});
ToggleGroup.displayName = "ToggleGroup";

export const ToggleGroupItem = React.forwardRef<
  HTMLButtonElement,
  React.ComponentPropsWithoutRef<typeof BaseToggle>
>(({ className, ...props }, ref) => (
  <BaseToggle
    ref={ref}
    className={cn(
      "inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-[var(--dial-radius-sm)] px-3 py-1.5 font-[family-name:var(--dial-font-mono)] text-xs font-semibold uppercase tracking-[0.06em] text-[var(--dial-muted)] transition-all select-none",
      "hover:text-[var(--dial-fg)]",
      "data-[pressed]:bg-[var(--dial-accent)] data-[pressed]:text-[var(--dial-accent-fg)] data-[pressed]:shadow-[var(--dial-shadow)]",
      "dial-focus-ring",
      className,
    )}
    {...props}
  />
));
ToggleGroupItem.displayName = "ToggleGroupItem";
