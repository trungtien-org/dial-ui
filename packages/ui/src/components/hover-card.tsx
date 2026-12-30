/**
 * @registry
 * name="hover-card"
 * type="ui"
 * title="HoverCard"
 * description="Floating technical hardware specification card revealed on hover or keyboard focus."
 * dependencies="clsx,tailwind-merge"
 */

import * as React from "react";
import { cn } from "../lib/cn";

export interface HoverCardProps {
  trigger: React.ReactNode;
  children: React.ReactNode;
  align?: "left" | "center" | "right";
  className?: string;
}

export function HoverCard({
  trigger,
  children,
  align = "left",
  className,
}: HoverCardProps) {
  const [open, setOpen] = React.useState(false);
  const timerRef = React.useRef<number | null>(null);

  const show = () => {
    if (timerRef.current) window.clearTimeout(timerRef.current);
    setOpen(true);
  };

  const hide = () => {
    timerRef.current = window.setTimeout(() => setOpen(false), 120);
  };

  const alignClass =
    align === "right"
      ? "justify-end"
      : align === "center"
        ? "justify-center"
        : "justify-start";

  return (
    <div
      className="relative inline-flex"
      onMouseEnter={show}
      onMouseLeave={hide}
      onFocus={show}
      onBlur={hide}
    >
      <div className="inline-flex">{trigger}</div>
      {open && (
        <div
          className={cn(
            "pointer-events-none absolute top-[calc(100%+8px)] right-0 left-0 z-50 flex",
            alignClass,
          )}
        >
          <div
            role="tooltip"
            className={cn(
              "dial-panel-elevated dial-popover-surface pointer-events-auto w-72 shrink-0 p-3.5 text-xs",
              className,
            )}
          >
            {children}
          </div>
        </div>
      )}
    </div>
  );
}
