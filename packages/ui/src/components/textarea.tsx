/**
 * @registry
 * name="textarea"
 * type="ui"
 * title="Textarea"
 * description="Recessed multi-line console and prompt input with crisp Vietnamese typography."
 */

import * as React from "react";
import { cn } from "../lib/cn";

export interface TextareaProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  screen?: boolean;
}

export const Textarea = React.forwardRef<HTMLTextAreaElement, TextareaProps>(
  ({ className, screen = false, ...props }, ref) => (
    <textarea
      ref={ref}
      className={cn(
        screen ? "dial-screen" : "dial-recessed",
        "min-h-[88px] w-full min-w-0 resize-y px-3 py-2.5 text-base sm:text-sm leading-relaxed focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--dial-accent)] transition-colors",
        "focus-visible:border-[var(--dial-accent)] focus-visible:ring-2 focus-within:ring-[var(--dial-accent)]/40",
        "disabled:cursor-not-allowed disabled:opacity-50",
        screen
          ? "font-[family-name:var(--dial-font-mono)] text-[var(--dial-screen-fg)] placeholder:text-[var(--dial-screen-fg)]/45"
          : "text-[var(--dial-fg)] placeholder:text-[var(--dial-muted)]/75",
        className,
      )}
      {...props}
    />
  ),
);
Textarea.displayName = "Textarea";
