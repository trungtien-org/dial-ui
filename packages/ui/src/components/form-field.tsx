/**
 * @registry
 * name="form-field"
 * type="ui"
 * title="FormField, SearchInput & NumberStepper"
 * description="Accessible hardware form field wrapper with code legend, hint & fault readout, plus recessed SearchInput and detented NumberStepper."
 * dependencies="clsx,tailwind-merge"
 */

import * as React from "react";
import { CloseIcon, MinusIcon, PlusIcon, SearchIcon } from "../icons/DialIcon";
import { cn } from "../lib/cn";
import { useDial } from "../provider/DialProvider";
import { Label } from "./label";

export interface FormFieldProps extends React.HTMLAttributes<HTMLDivElement> {
  label: string;
  code?: string;
  htmlFor?: string;
  description?: string;
  error?: string;
  required?: boolean;
}

export function FormField({
  label,
  code,
  htmlFor,
  description,
  error,
  required,
  className,
  children,
  ...props
}: FormFieldProps) {
  return (
    <div className={cn("flex flex-col gap-1.5", className)} {...props}>
      <div className="flex items-center justify-between gap-2">
        <Label htmlFor={htmlFor} code={code}>
          {label}
          {required && <span className="ml-0.5 text-[var(--dial-accent)]">*</span>}
        </Label>
        {error && (
          <span className="font-[family-name:var(--dial-font-mono)] text-[11px] font-bold text-[var(--dial-danger)] uppercase">
            FAULT
          </span>
        )}
      </div>
      {children}
      {error ? (
        <p role="alert" className="text-xs font-medium text-[var(--dial-danger)]">
          {error}
        </p>
      ) : (
        description && <p className="text-xs text-[var(--dial-muted)]">{description}</p>
      )}
    </div>
  );
}

export interface SearchInputProps
  extends Omit<React.InputHTMLAttributes<HTMLInputElement>, "type"> {
  onClear?: () => void;
}

export const SearchInput = React.forwardRef<HTMLInputElement, SearchInputProps>(
  ({ className, value, onChange, onClear, ...props }, ref) => {
    const hasValue = Boolean(value && String(value).length > 0);
    return (
      <div
        className={cn(
          "dial-recessed flex h-9 items-center gap-2 px-3 focus-within:border-[var(--dial-accent)]",
          className,
        )}
      >
        <SearchIcon size={14} className="text-[var(--dial-muted)]" />
        <input
          ref={ref}
          type="search"
          value={value}
          onChange={onChange}
          className="w-full min-w-0 bg-transparent text-base sm:text-sm text-[var(--dial-fg)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--dial-accent)] placeholder:text-[var(--dial-muted)]"
          {...props}
        />
        {hasValue && onClear && (
          <button
            type="button"
            aria-label="Clear search"
            onClick={onClear}
            className="cursor-pointer rounded p-0.5 text-[var(--dial-muted)] hover:text-[var(--dial-fg)]"
          >
            <CloseIcon size={13} />
          </button>
        )}
      </div>
    );
  },
);
SearchInput.displayName = "SearchInput";

export interface NumberStepperProps {
  value?: number;
  defaultValue?: number;
  min?: number;
  max?: number;
  step?: number;
  unit?: string;
  onValueChange?: (value: number) => void;
  className?: string;
}

export function NumberStepper({
  value: controlled,
  defaultValue = 48,
  min = 0,
  max = 100,
  step = 1,
  unit,
  onValueChange,
  className,
}: NumberStepperProps) {
  const { playSound } = useDial();
  const [internal, setInternal] = React.useState(defaultValue);
  const current = controlled !== undefined ? controlled : internal;

  const commit = (next: number) => {
    const clamped = Math.max(min, Math.min(max, Number(next.toFixed(4))));
    if (clamped === current) return;
    playSound("detent", (clamped - min) / Math.max(1, max - min));
    if (controlled === undefined) setInternal(clamped);
    onValueChange?.(clamped);
  };

  return (
    <div
      className={cn(
        "dial-recessed inline-flex h-9 items-center overflow-hidden p-0.5",
        className,
      )}
    >
      <button
        type="button"
        aria-label="Decrease value"
        disabled={current <= min}
        onClick={() => commit(current - step)}
        className="dial-tactile dial-focus-ring inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-[var(--dial-radius-sm)] bg-[var(--dial-surface-elevated)] text-[var(--dial-fg)] disabled:opacity-40"
      >
        <MinusIcon size={13} />
      </button>
      <div className="dial-tabular flex min-w-[68px] items-center justify-center gap-1 px-2 font-[family-name:var(--dial-font-mono)] text-xs font-bold text-[var(--dial-fg)]">
        <span>{current}</span>
        {unit && <span className="text-[11px] text-[var(--dial-muted)]">{unit}</span>}
      </div>
      <button
        type="button"
        aria-label="Increase value"
        disabled={current >= max}
        onClick={() => commit(current + step)}
        className="dial-tactile dial-focus-ring inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-[var(--dial-radius-sm)] bg-[var(--dial-surface-elevated)] text-[var(--dial-fg)] disabled:opacity-40"
      >
        <PlusIcon size={13} />
      </button>
    </div>
  );
}
