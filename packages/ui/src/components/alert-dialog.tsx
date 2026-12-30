/**
 * @registry
 * name="alert-dialog"
 * type="ui"
 * title="AlertDialog"
 * description="Critical hardware interlock confirmation dialog built on @base-ui/react."
 * dependencies="@base-ui/react"
 */

import * as React from "react";
import { AlertDialog as BaseAlertDialog } from "@base-ui/react/alert-dialog";
import { cn } from "../lib/cn";

export const AlertDialog = BaseAlertDialog.Root;
export const AlertDialogTrigger = BaseAlertDialog.Trigger;
export const AlertDialogClose = BaseAlertDialog.Close;

export const AlertDialogContent = React.forwardRef<
  HTMLDivElement,
  React.ComponentPropsWithoutRef<typeof BaseAlertDialog.Popup>
>(({ className, ...props }, ref) => (
  <BaseAlertDialog.Portal>
    <BaseAlertDialog.Backdrop className="dial-overlay-backdrop fixed inset-0 z-50 bg-black/60 backdrop-blur-[2px]" />
    <div className="pointer-events-none fixed inset-0 z-50 flex items-center justify-center p-4">
      <BaseAlertDialog.Popup
        ref={ref}
        aria-modal="true"
        className={cn(
          "dial-panel-elevated dial-dialog-surface dial-focus-ring pointer-events-auto relative w-[min(92vw,460px)] border-t-4 border-t-[var(--dial-danger)] p-6",
          className,
        )}
        {...props}
      />
    </div>
  </BaseAlertDialog.Portal>
));
AlertDialogContent.displayName = "AlertDialogContent";

export const AlertDialogTitle = React.forwardRef<
  HTMLHeadingElement,
  React.ComponentPropsWithoutRef<typeof BaseAlertDialog.Title>
>(({ className, ...props }, ref) => (
  <BaseAlertDialog.Title
    ref={ref}
    className={cn(
      "font-[family-name:var(--dial-font-display)] text-base font-semibold text-[var(--dial-fg)]",
      className,
    )}
    {...props}
  />
));
AlertDialogTitle.displayName = "AlertDialogTitle";

export const AlertDialogDescription = React.forwardRef<
  HTMLParagraphElement,
  React.ComponentPropsWithoutRef<typeof BaseAlertDialog.Description>
>(({ className, ...props }, ref) => (
  <BaseAlertDialog.Description
    ref={ref}
    className={cn("mt-2 text-sm text-[var(--dial-muted)] leading-relaxed", className)}
    {...props}
  />
));
AlertDialogDescription.displayName = "AlertDialogDescription";

export const AlertDialogFooter = ({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) => (
  <div className={cn("mt-5 flex items-center justify-end gap-2.5", className)} {...props} />
);
