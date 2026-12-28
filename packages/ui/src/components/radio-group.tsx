/**
 * @registry
 * name="radio-group"
 * type="ui"
 * title="RadioGroup"
 * description="Interlocked hardware radio bank powered by @base-ui/react."
 * dependencies="@base-ui/react"
 */

import * as React from "react";
import { RadioGroup as BaseRadioGroup } from "@base-ui/react/radio-group";
import { Radio as BaseRadio } from "@base-ui/react/radio";
import { cn } from "../lib/cn";
import { useDial } from "../provider/DialProvider";

export const RadioGroup = React.forwardRef<
  HTMLDivElement,
  React.ComponentPropsWithoutRef<typeof BaseRadioGroup>
>(({ className, onValueChange, ...props }, ref) => {
  const { playSound } = useDial();

  return (
    <BaseRadioGroup
      ref={ref}
      onValueChange={(value, details) => {
        playSound("detent", 0.65);
        onValueChange?.(value, details);
      }}
      className={cn("grid gap-2", className)}
      {...props}
    />
  );
});
RadioGroup.displayName = "RadioGroup";

export interface RadioGroupItemProps
  extends React.ComponentPropsWithoutRef<typeof BaseRadio.Root> {
  label?: string;
}

export const RadioGroupItem = React.forwardRef<HTMLButtonElement, RadioGroupItemProps>(
  ({ className, label, ...props }, ref) => {
    const item = (
      <BaseRadio.Root
        ref={ref}
        className={cn(
          "inline-flex h-5 w-5 shrink-0 cursor-pointer items-center justify-center rounded-full",
          "border border-[var(--dial-border-strong)] bg-[var(--dial-recessed)] shadow-[var(--dial-shadow-inset)]",
          "data-[checked]:border-[var(--dial-accent)] dial-focus-ring disabled:opacity-45",
          className,
        )}
        {...props}
      >
        <BaseRadio.Indicator className="h-2.5 w-2.5 rounded-full bg-[var(--dial-accent)] shadow-[0_0_6px_var(--dial-accent)]" />
      </BaseRadio.Root>
    );

    if (!label) return item;

    return (
      <label className="inline-flex cursor-pointer items-center gap-2.5 select-none">
        {item}
        <span className="text-sm text-[var(--dial-fg)]">{label}</span>
      </label>
    );
  },
);
RadioGroupItem.displayName = "RadioGroupItem";
