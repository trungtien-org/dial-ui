/**
 * @registry
 * name="dropdown-menu"
 * type="ui"
 * title="DropdownMenu"
 * description="Contextual hardware command menu powered by @base-ui/react."
 * dependencies="@base-ui/react"
 */

import * as React from "react";
import { Menu as BaseMenu } from "@base-ui/react/menu";
import { cn } from "../lib/cn";
import { useDial } from "../provider/DialProvider";

export const DropdownMenu = BaseMenu.Root;
export const DropdownMenuTrigger = BaseMenu.Trigger;

export interface DropdownMenuContentProps
  extends React.ComponentPropsWithoutRef<typeof BaseMenu.Popup> {
  sideOffset?: number;
  align?: "start" | "center" | "end";
}

export const DropdownMenuContent = React.forwardRef<HTMLDivElement, DropdownMenuContentProps>(
  ({ className, sideOffset = 6, align = "start", ...props }, ref) => (
    <BaseMenu.Portal>
      <BaseMenu.Positioner sideOffset={sideOffset} align={align} className="z-50">
        <BaseMenu.Popup
          ref={ref}
          className={cn("dial-panel-elevated dial-popover-surface min-w-44 p-1 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--dial-accent)]", className)}
          {...props}
        />
      </BaseMenu.Positioner>
    </BaseMenu.Portal>
  ),
);
DropdownMenuContent.displayName = "DropdownMenuContent";

export const DropdownMenuItem = React.forwardRef<
  HTMLDivElement,
  React.ComponentPropsWithoutRef<typeof BaseMenu.Item>
>(({ className, onClick, ...props }, ref) => {
  const { playSound } = useDial();

  return (
    <BaseMenu.Item
      ref={ref}
      onClick={(e) => {
        playSound("click");
        onClick?.(e);
      }}
      className={cn(
        "flex cursor-pointer items-center justify-between gap-3 rounded-[var(--dial-radius-sm)] px-2.5 py-1.5 text-sm text-[var(--dial-fg)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--dial-accent)] select-none",
        "data-[highlighted]:bg-[var(--dial-accent)] data-[highlighted]:text-[var(--dial-accent-fg)]",
        "data-[disabled]:pointer-events-none data-[disabled]:opacity-45",
        className,
      )}
      {...props}
    />
  );
});
DropdownMenuItem.displayName = "DropdownMenuItem";

export const DropdownMenuSeparator = React.forwardRef<
  HTMLDivElement,
  React.ComponentPropsWithoutRef<typeof BaseMenu.Separator>
>(({ className, ...props }, ref) => (
  <BaseMenu.Separator
    ref={ref}
    className={cn("my-1 h-px bg-[var(--dial-border)]", className)}
    {...props}
  />
));
DropdownMenuSeparator.displayName = "DropdownMenuSeparator";
