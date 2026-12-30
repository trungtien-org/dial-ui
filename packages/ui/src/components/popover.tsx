/**
 * @registry
 * name="popover"
 * type="ui"
 * title="Popover"
 * description="Floating calibration panel popover powered by @base-ui/react."
 * dependencies="@base-ui/react"
 */

import * as React from "react";
import { Popover as BasePopover } from "@base-ui/react/popover";
import { cn } from "../lib/cn";

export const Popover = BasePopover.Root;
export const PopoverTrigger = BasePopover.Trigger;
export const PopoverClose = BasePopover.Close;

export interface PopoverContentProps extends React.ComponentPropsWithoutRef<typeof BasePopover.Popup> {
  sideOffset?: number;
  align?: "start" | "center" | "end";
}

export const PopoverContent = React.forwardRef<HTMLDivElement, PopoverContentProps>(
  ({ className, sideOffset = 8, align = "center", ...props }, ref) => (
    <BasePopover.Portal>
      <BasePopover.Positioner sideOffset={sideOffset} align={align} className="z-50">
        <BasePopover.Popup
          ref={ref}
          className={cn("dial-panel-elevated dial-popover-surface w-72 p-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--dial-accent)]", className)}
          {...props}
        />
      </BasePopover.Positioner>
    </BasePopover.Portal>
  ),
);
PopoverContent.displayName = "PopoverContent";
