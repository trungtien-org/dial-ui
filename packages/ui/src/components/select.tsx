/**
 * @registry
 * name="select"
 * type="ui"
 * title="Select"
 * description="Calibrated detented hardware dropdown selector built on @base-ui/react."
 * dependencies="@base-ui/react"
 */

import { Select as BaseSelect } from "@base-ui/react/select";
import { CheckIcon, ChevronDownIcon } from "../icons/DialIcon";
import { cn } from "../lib/cn";
import { useDial } from "../provider/DialProvider";

export interface SelectOption {
  value: string;
  label: string;
  badge?: string;
}

export interface SelectProps {
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  options: SelectOption[];
  placeholder?: string;
  disabled?: boolean;
  className?: string;
  "aria-label"?: string;
}

export function Select({
  value,
  defaultValue,
  onValueChange,
  options,
  placeholder = "Select...",
  disabled = false,
  className,
  "aria-label": ariaLabel,
}: SelectProps) {
  const { playSound } = useDial();

  const handleChange = (next: string | null) => {
    if (next === null) return;
    playSound("detent", 0.7);
    onValueChange?.(next);
  };

  return (
    <BaseSelect.Root
      value={value}
      defaultValue={defaultValue}
      onValueChange={handleChange}
      disabled={disabled}
    >
      <BaseSelect.Trigger
        aria-label={ariaLabel}
        className={cn(
          "dial-panel dial-tactile dial-focus-ring flex h-9 w-full items-center justify-between gap-2 px-3 text-sm text-[var(--dial-fg)] cursor-pointer disabled:opacity-45",
          className,
        )}
      >
        <BaseSelect.Value placeholder={placeholder} />
        <BaseSelect.Icon>
          <ChevronDownIcon size={15} className="text-[var(--dial-muted)]" />
        </BaseSelect.Icon>
      </BaseSelect.Trigger>
      <BaseSelect.Portal>
        <BaseSelect.Positioner sideOffset={6} className="z-50">
          <BaseSelect.Popup className="dial-panel-elevated min-w-[var(--anchor-width)] overflow-hidden p-1">
            {options.map((opt) => (
              <BaseSelect.Item
                key={opt.value}
                value={opt.value}
                className={cn(
                  "flex cursor-pointer items-center justify-between gap-3 rounded-[var(--dial-radius-sm)] px-2.5 py-1.5 text-sm text-[var(--dial-fg)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--dial-accent)] select-none",
                  "data-[highlighted]:bg-[var(--dial-accent)] data-[highlighted]:text-[var(--dial-accent-fg)]",
                )}
              >
                <span className="flex items-center gap-2">
                  <BaseSelect.ItemIndicator className="inline-flex w-3.5 items-center justify-center">
                    <CheckIcon size={13} />
                  </BaseSelect.ItemIndicator>
                  <BaseSelect.ItemText>{opt.label}</BaseSelect.ItemText>
                </span>
                {opt.badge && (
                  <span className="font-[family-name:var(--dial-font-mono)] text-[11px] opacity-75">
                    {opt.badge}
                  </span>
                )}
              </BaseSelect.Item>
            ))}
          </BaseSelect.Popup>
        </BaseSelect.Positioner>
      </BaseSelect.Portal>
    </BaseSelect.Root>
  );
}
