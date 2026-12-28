/**
 * @registry
 * name="checkbox"
 * type="ui"
 * title="Checkbox"
 * description="Recessed tactile hardware checkbox built on @base-ui/react."
 * dependencies="@base-ui/react"
 */

import * as React from "react";
import { Checkbox as BaseCheckbox } from "@base-ui/react/checkbox";
import { CheckIcon } from "../icons/DialIcon";
import { cn } from "../lib/cn";
import { useDial } from "../provider/DialProvider";

export interface CheckboxProps extends React.ComponentPropsWithoutRef<typeof BaseCheckbox.Root> {
  label?: string;
}

export const Checkbox = React.forwardRef<HTMLButtonElement, CheckboxProps>(
  ({ className, label, onCheckedChange, ...props }, ref) => {
    const { playSound } = useDial();

    const handleChange: typeof onCheckedChange = (checked, details) => {
      playSound(checked ? "toggle-on" : "toggle-off");
      onCheckedChange?.(checked, details);
    };

    const box = (
      <BaseCheckbox.Root
        ref={ref}
        onCheckedChange={handleChange}
        className={cn(
          "inline-flex h-5 w-5 shrink-0 cursor-pointer items-center justify-center rounded-[var(--dial-radius-sm)]",
          "border border-[var(--dial-border-strong)] bg-[var(--dial-recessed)] shadow-[var(--dial-shadow-inset)]",
          "data-[checked]:bg-[var(--dial-accent)] data-[checked]:border-[var(--dial-accent)] data-[checked]:text-[var(--dial-accent-fg)]",
          "dial-tactile dial-focus-ring disabled:cursor-not-allowed disabled:opacity-45",
          className,
        )}
        {...props}
      >
        <BaseCheckbox.Indicator className="flex items-center justify-center">
          <CheckIcon size={13} strokeWidth={2.5} />
        </BaseCheckbox.Indicator>
      </BaseCheckbox.Root>
    );

    if (!label) return box;

    return (
      <label className="inline-flex cursor-pointer items-center gap-2.5 select-none">
        {box}
        <span className="text-sm text-[var(--dial-fg)]">{label}</span>
      </label>
    );
  },
);
Checkbox.displayName = "Checkbox";
