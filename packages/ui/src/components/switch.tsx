/**
 * @registry
 * name="switch"
 * type="ui"
 * title="Switch"
 * description="Tactile hardware slide switch powered by @base-ui/react with illuminated state and mechanical click."
 * dependencies="@base-ui/react"
 */

import * as React from "react";
import { Switch as BaseSwitch } from "@base-ui/react/switch";
import { cn } from "../lib/cn";
import { useDial } from "../provider/DialProvider";

export interface SwitchProps extends React.ComponentPropsWithoutRef<typeof BaseSwitch.Root> {
  label?: string;
  silent?: boolean;
}

export const Switch = React.forwardRef<HTMLButtonElement, SwitchProps>(
  ({ className, label, silent = false, onCheckedChange, ...props }, ref) => {
    const { playSound } = useDial();

    const handleChange: typeof onCheckedChange = (checked, details) => {
      if (!silent) playSound(checked ? "toggle-on" : "toggle-off");
      onCheckedChange?.(checked, details);
    };

    const control = (
      <BaseSwitch.Root
        ref={ref}
        onCheckedChange={handleChange}
        className={cn(
          "group relative inline-flex h-6 w-11 shrink-0 cursor-pointer items-center rounded-full border border-[var(--dial-border-strong)] p-0.5 transition-colors",
          "bg-[var(--dial-recessed)] shadow-[var(--dial-shadow-inset)]",
          "data-[checked]:bg-[var(--dial-accent)] data-[checked]:border-[var(--dial-accent)]",
          "dial-focus-ring disabled:cursor-not-allowed disabled:opacity-45",
          className,
        )}
        {...props}
      >
        <BaseSwitch.Thumb
          className={cn(
            "pointer-events-none block h-4.5 w-4.5 rounded-full border border-[var(--dial-border-strong)]",
            "bg-[var(--dial-surface-elevated)] shadow-[0_1px_3px_rgba(0,0,0,0.3)]",
            "origin-left data-[checked]:origin-right transition-transform duration-[410ms] [transition-timing-function:var(--dial-ease-glide)] translate-x-0 data-[checked]:translate-x-5 group-active:scale-x-110",
          )}
        />
      </BaseSwitch.Root>
    );

    if (!label) return control;

    return (
      <label className="inline-flex cursor-pointer items-center gap-2.5 select-none">
        {control}
        <span className="text-sm font-medium text-[var(--dial-fg)]">{label}</span>
      </label>
    );
  },
);
Switch.displayName = "Switch";
