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
      ? "right-0"
      : align === "center"
        ? "left-1/2 -translate-x-1/2"
        : "left-0";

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
          role="tooltip"
          className={cn(
            "dial-panel-elevated absolute top-[calc(100%+8px)] z-50 w-72 p-3.5 text-xs",
            alignClass,
            className,
          )}
        >
          {children}
        </div>
      )}
    </div>
  );
}
