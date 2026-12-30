/**
 * @registry
 * name="button"
 * type="ui"
 * title="Button"
 * description="Tactile industrial push-button with hardware press travel, optional status LED dot, and procedural click audio."
 * dependencies="class-variance-authority"
 */

import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "../lib/cn";
import { useDial } from "../provider/DialProvider";

export const buttonVariants = cva(
  [
    "dial-btn inline-flex items-center justify-center gap-2 select-none whitespace-nowrap font-medium",
    "dial-focus-ring cursor-pointer disabled:pointer-events-none disabled:opacity-45",
    "rounded-[var(--dial-radius-sm)] border text-sm leading-none",
  ],
  {
    variants: {
      variant: {
        primary: [
          "dial-tactile bg-[var(--dial-accent)] text-[var(--dial-accent-fg)] border-[var(--dial-accent)]",
          "shadow-[inset_0_1px_0_rgba(255,255,255,0.28),var(--dial-shadow)]",
          "hover:brightness-105",
        ],
        secondary: [
          "dial-tactile bg-[var(--dial-surface)] text-[var(--dial-fg)] border-[var(--dial-border-strong)]",
          "shadow-[inset_0_1px_0_var(--dial-bevel-light),var(--dial-shadow)]",
          "hover:bg-[var(--dial-surface-elevated)]",
        ],
        hardware: [
          "dial-tactile bg-[var(--dial-surface-elevated)] text-[var(--dial-fg)] border-[var(--dial-border-strong)]",
          "font-[family-name:var(--dial-font-mono)] text-xs uppercase tracking-[0.08em]",
          "shadow-[inset_0_1px_0_var(--dial-bevel-light),0_3px_0_var(--dial-border-strong),var(--dial-shadow)]",
          "active:shadow-[inset_0_2px_4px_rgba(0,0,0,0.2)]",
        ],
        recessed: [
          "dial-tactile bg-[var(--dial-recessed)] text-[var(--dial-fg)] border-[var(--dial-border)]",
          "shadow-[var(--dial-shadow-inset)] hover:border-[var(--dial-border-strong)]",
        ],
        ghost: [
          "bg-transparent text-[var(--dial-fg)] border-transparent transition-[background-color,border-color,color] duration-150",
          "hover:bg-[var(--dial-recessed)] hover:border-[var(--dial-border)]",
        ],
        danger: [
          "dial-tactile bg-[var(--dial-danger)] text-[var(--dial-danger-fg)] border-[var(--dial-danger)]",
          "shadow-[inset_0_1px_0_rgba(255,255,255,0.25),var(--dial-shadow)]",
          "hover:brightness-105",
        ],
      },
      size: {
        sm: "h-8 px-3 text-xs",
        md: "h-9 px-4 text-sm",
        lg: "h-11 px-5 text-sm",
        icon: "h-9 w-9 p-0",
      },
    },
    defaultVariants: {
      variant: "secondary",
      size: "md",
    },
  },
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  /** Optional illuminated status LED dot inside the button */
  led?: "off" | "active" | "success" | "warning" | "danger";
  /** Disable tactile click audio for this button */
  silent?: boolean;
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, led, silent = false, onClick, children, type = "button", ...props }, ref) => {
    const { playSound } = useDial();

    const handleClick = (e: React.MouseEvent<HTMLButtonElement>) => {
      if (!silent) playSound("click");
      onClick?.(e);
    };

    const ledColor =
      led === "active"
        ? variant === "primary"
          ? "bg-[var(--dial-accent-fg)] shadow-[0_0_8px_var(--dial-accent-fg)]"
          : "bg-[var(--dial-accent)] shadow-[0_0_8px_var(--dial-accent)]"
        : led === "success"
          ? "bg-[var(--dial-success)] shadow-[0_0_8px_var(--dial-success)]"
          : led === "warning"
            ? "bg-[var(--dial-warning)] shadow-[0_0_8px_var(--dial-warning)]"
            : led === "danger"
              ? "bg-[var(--dial-danger)] shadow-[0_0_8px_var(--dial-danger)]"
              : "bg-[var(--dial-border-strong)] opacity-55";

    return (
      <button
        ref={ref}
        type={type}
        data-variant={variant ?? "secondary"}
        className={cn(
          buttonVariants({ variant, size }),
          led && size === "sm" && "pl-2.5 pr-3",
          led && (!size || size === "md") && "pl-3.5 pr-4",
          led && size === "lg" && "pl-4 pr-5",
          className,
        )}
        onClick={handleClick}
        {...props}
      >
        {led && (
          <span
            aria-hidden="true"
            className={cn("h-2 w-2 rounded-full transition-[transform,opacity,background-color,border-color,color,box-shadow]", ledColor)}
          />
        )}
        {children}
      </button>
    );
  },
);
Button.displayName = "Button";
