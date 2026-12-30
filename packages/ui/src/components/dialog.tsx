/**
 * @registry
 * name="dialog"
 * type="ui"
 * title="Dialog"
 * description="Hardware inspection modal dialog powered by @base-ui/react."
 * dependencies="@base-ui/react"
 */

import * as React from "react";
import { Dialog as BaseDialog } from "@base-ui/react/dialog";
import { CloseIcon } from "../icons/DialIcon";
import { cn } from "../lib/cn";

export const Dialog = BaseDialog.Root;
export const DialogTrigger = BaseDialog.Trigger;
export const DialogClose = BaseDialog.Close;

export interface DialogContentProps extends React.ComponentPropsWithoutRef<typeof BaseDialog.Popup> {
  showClose?: boolean;
}

export const DialogContent = React.forwardRef<HTMLDivElement, DialogContentProps>(
  ({ className, children, showClose = true, ...props }, ref) => (
    <BaseDialog.Portal>
      <BaseDialog.Backdrop className="dial-overlay-backdrop fixed inset-0 z-50 bg-black/55 backdrop-blur-[2px]" />
      <div className="pointer-events-none fixed inset-0 z-50 flex items-center justify-center p-4">
        <BaseDialog.Popup
          ref={ref}
          aria-modal="true"
          className={cn(
            "dial-panel-elevated dial-dialog-surface dial-focus-ring pointer-events-auto relative w-[min(92vw,520px)] p-6",
            className,
          )}
          {...props}
        >
          {showClose && (
            <BaseDialog.Close
              aria-label="Close"
              className="dial-tactile dial-focus-ring absolute top-4 right-4 inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-[var(--dial-radius-sm)] border border-[var(--dial-border)] bg-[var(--dial-recessed)] text-[var(--dial-muted)] hover:text-[var(--dial-fg)]"
            >
              <CloseIcon size={15} />
            </BaseDialog.Close>
          )}
          {children}
        </BaseDialog.Popup>
      </div>
    </BaseDialog.Portal>
  ),
);
DialogContent.displayName = "DialogContent";

export const DialogHeader = ({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) => (
  <div className={cn("mb-4 flex flex-col gap-1 pr-8", className)} {...props} />
);

export const DialogTitle = React.forwardRef<
  HTMLHeadingElement,
  React.ComponentPropsWithoutRef<typeof BaseDialog.Title>
>(({ className, ...props }, ref) => (
  <BaseDialog.Title
    ref={ref}
    className={cn(
      "font-[family-name:var(--dial-font-display)] text-lg font-semibold text-[var(--dial-fg)]",
      className,
    )}
    {...props}
  />
));
DialogTitle.displayName = "DialogTitle";

export const DialogDescription = React.forwardRef<
  HTMLParagraphElement,
  React.ComponentPropsWithoutRef<typeof BaseDialog.Description>
>(({ className, ...props }, ref) => (
  <BaseDialog.Description
    ref={ref}
    className={cn("text-sm text-[var(--dial-muted)] leading-relaxed", className)}
    {...props}
  />
));
DialogDescription.displayName = "DialogDescription";

export const DialogFooter = ({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) => (
  <div className={cn("mt-5 flex items-center justify-end gap-2.5", className)} {...props} />
);
