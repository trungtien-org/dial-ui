/**
 * @registry
 * name="resizable"
 * type="ui"
 * title="Resizable"
 * description="Interactive machined rack split-panel container with pointer-draggable anodized divider and keyboard resize steps."
 * dependencies="clsx,tailwind-merge"
 */

import * as React from "react";
import { GripIcon } from "../icons/DialIcon";
import { cn } from "../lib/cn";
import { useDial } from "../provider/DialProvider";

export interface ResizableSplitProps extends React.HTMLAttributes<HTMLDivElement> {
  direction?: "horizontal" | "vertical";
  defaultRatio?: number;
  minRatio?: number;
  maxRatio?: number;
  first: React.ReactNode;
  second: React.ReactNode;
}

export function ResizableSplit({
  direction = "horizontal",
  defaultRatio = 45,
  minRatio = 20,
  maxRatio = 80,
  first,
  second,
  className,
  ...props
}: ResizableSplitProps) {
  const { playSound } = useDial();
  const [ratio, setRatio] = React.useState(defaultRatio);
  const [dragging, setDragging] = React.useState(false);
  const containerRef = React.useRef<HTMLDivElement>(null);

  const clamp = (v: number) => Math.max(minRatio, Math.min(maxRatio, Math.round(v)));

  const onPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    e.preventDefault();
    setDragging(true);
    playSound("detent", ratio / 100);
    const el = containerRef.current;
    if (!el) return;

    const onMove = (ev: PointerEvent) => {
      const rect = el.getBoundingClientRect();
      const pct =
        direction === "horizontal"
          ? ((ev.clientX - rect.left) / Math.max(1, rect.width)) * 100
          : ((ev.clientY - rect.top) / Math.max(1, rect.height)) * 100;
      setRatio(clamp(pct));
    };

    const onUp = () => {
      setDragging(false);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
    };

    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", onUp);
  };

  const isHorizontal = direction === "horizontal";

  return (
    <div
      ref={containerRef}
      className={cn(
        "dial-panel flex overflow-hidden",
        isHorizontal ? "flex-row" : "flex-col",
        className,
      )}
      {...props}
    >
      <div
        className="min-h-0 min-w-0 overflow-auto p-3"
        style={isHorizontal ? { width: `${ratio}%` } : { height: `${ratio}%` }}
      >
        {first}
      </div>

      <div
        role="separator"
        tabIndex={0}
        aria-orientation={isHorizontal ? "vertical" : "horizontal"}
        aria-valuenow={ratio}
        aria-valuemin={minRatio}
        aria-valuemax={maxRatio}
        aria-label="Resize rack partition"
        onPointerDown={onPointerDown}
        onKeyDown={(e) => {
          if (e.key === "ArrowLeft" || e.key === "ArrowUp") {
            e.preventDefault();
            const next = clamp(ratio - 5);
            setRatio(next);
            playSound("detent", next / 100);
          } else if (e.key === "ArrowRight" || e.key === "ArrowDown") {
            e.preventDefault();
            const next = clamp(ratio + 5);
            setRatio(next);
            playSound("detent", next / 100);
          }
        }}
        className={cn(
          "dial-focus-ring flex shrink-0 select-none items-center justify-center bg-[var(--dial-recessed)] text-[var(--dial-muted)] transition hover:bg-[var(--dial-accent)] hover:text-[var(--dial-accent-fg)]",
          isHorizontal
            ? "w-3 cursor-col-resize border-x border-[var(--dial-border)]"
            : "h-3 cursor-row-resize border-y border-[var(--dial-border)]",
          dragging && "bg-[var(--dial-accent)] text-[var(--dial-accent-fg)]",
        )}
      >
        <GripIcon size={12} className={!isHorizontal ? "rotate-90" : undefined} />
      </div>

      <div className="min-h-0 min-w-0 flex-1 overflow-auto p-3">{second}</div>
    </div>
  );
}
