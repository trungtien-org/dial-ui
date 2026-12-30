/**
 * @registry
 * name="sheet"
 * type="ui"
 * title="Sheet"
 * description="Slide-out side instrument drawer powered by @base-ui/react."
 * dependencies="@base-ui/react"
 */

import * as React from "react";
import { Dialog as BaseDialog } from "@base-ui/react/dialog";
import { CloseIcon } from "../icons/DialIcon";
import { cn } from "../lib/cn";

export const Sheet = BaseDialog.Root;
export const SheetTrigger = BaseDialog.Trigger;
export const SheetClose = BaseDialog.Close;

export interface SheetContentProps extends React.ComponentPropsWithoutRef<typeof BaseDialog.Popup> {
  side?: "left" | "right";
}

export const SheetContent = React.forwardRef<HTMLDivElement, SheetContentProps>(
  ({ className, side = "right", children, ...props }, ref) => (
    <BaseDialog.Portal>
      <BaseDialog.Backdrop className="dial-overlay-backdrop fixed inset-0 z-50 bg-black/55 backdrop-blur-[2px]" />
      <BaseDialog.Popup
        ref={ref}
        className={cn(
          "dial-panel-elevated fixed top-0 bottom-0 z-50 flex w-[min(92vw,400px)] flex-col rounded-none p-6 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--dial-accent)]",
          side === "right" ? "dial-sheet-right right-0 border-l" : "dial-sheet-left left-0 border-r",
          className,
        )}
        {...props}
      >
        <BaseDialog.Close
          aria-label="Close"
          className="dial-tactile dial-focus-ring absolute top-4 right-4 inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-[var(--dial-radius-sm)] border border-[var(--dial-border)] bg-[var(--dial-recessed)] text-[var(--dial-muted)] hover:text-[var(--dial-fg)]"
        >
          <CloseIcon size={15} />
        </BaseDialog.Close>
        {children}
      </BaseDialog.Popup>
    </BaseDialog.Portal>
  ),
);
SheetContent.displayName = "SheetContent";

export const SheetTitle = BaseDialog.Title;
export const SheetDescription = BaseDialog.Description;
