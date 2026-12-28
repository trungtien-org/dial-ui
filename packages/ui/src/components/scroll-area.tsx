/**
 * @registry
 * name="scroll-area"
 * type="ui"
 * title="ScrollArea"
 * description="Machined track scroll container powered by @base-ui/react."
 * dependencies="@base-ui/react"
 */

import * as React from "react";
import { ScrollArea as BaseScrollArea } from "@base-ui/react/scroll-area";
import { cn } from "../lib/cn";

export interface ScrollAreaProps extends React.ComponentPropsWithoutRef<typeof BaseScrollArea.Root> {
  viewportClassName?: string;
}

export const ScrollArea = React.forwardRef<HTMLDivElement, ScrollAreaProps>(
  ({ className, viewportClassName, children, ...props }, ref) => (
    <BaseScrollArea.Root
      ref={ref}
      className={cn("relative overflow-hidden", className)}
      {...props}
    >
      <BaseScrollArea.Viewport className={cn("h-full w-full", viewportClassName)}>
        {children}
      </BaseScrollArea.Viewport>
      <BaseScrollArea.Scrollbar
        orientation="vertical"
        className="flex w-2.5 touch-none select-none bg-[var(--dial-recessed)]/80 p-0.5"
      >
        <BaseScrollArea.Thumb className="w-full rounded-full bg-[var(--dial-border-strong)]" />
      </BaseScrollArea.Scrollbar>
    </BaseScrollArea.Root>
  ),
);
ScrollArea.displayName = "ScrollArea";
