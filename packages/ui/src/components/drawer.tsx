/**
 * @registry
 * name="drawer"
 * type="ui"
 * title="Drawer"
 * description="Slide-up bottom or side mechanical inspection drawer powered by @base-ui/react/dialog with focus trap, restoreFocus, machined grip bar, and exit choreography."
 * dependencies="@base-ui/react,clsx,tailwind-merge"
 */

import * as React from "react";
import { Dialog as BaseDialog } from "@base-ui/react/dialog";
import { CloseIcon } from "../icons/DialIcon";
import { cn } from "../lib/cn";
import { useDial } from "../provider/DialProvider";

export interface DrawerProps {
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  side?: "bottom" | "right";
  title?: string;
  description?: string;
  trigger?: React.ReactNode;
  children: React.ReactNode;
  className?: string;
}

export function Drawer({
  open: controlledOpen,
  onOpenChange,
  side = "bottom",
  title,
  description,
  trigger,
  children,
  className,
}: DrawerProps) {
  const { playSound } = useDial();

  const handleOpenChange = React.useCallback(
    (next: boolean) => {
      onOpenChange?.(next);
      playSound(next ? "toggle-on" : "toggle-off");
    },
    [onOpenChange, playSound],
  );

  return (
    <BaseDialog.Root open={controlledOpen} onOpenChange={handleOpenChange}>
      {trigger && (
        <BaseDialog.Trigger className="dial-focus-ring inline-flex cursor-pointer border-0 bg-transparent p-0">
          {trigger}
        </BaseDialog.Trigger>
      )}
      <BaseDialog.Portal>
        <BaseDialog.Backdrop className="dial-overlay-backdrop fixed inset-0 z-50 bg-black/55 backdrop-blur-[2px]" />
        <BaseDialog.Popup
          aria-label={!title ? "Drawer" : undefined}
          className={cn(
            "dial-panel-elevated fixed z-50 flex flex-col gap-4 p-5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--dial-accent)]",
            side === "bottom"
              ? "dial-drawer-bottom right-0 bottom-0 left-0 max-h-[85dvh] w-full rounded-b-none rounded-t-[var(--dial-radius-lg)] border-b-0"
              : "dial-sheet-right top-0 right-0 bottom-0 h-dvh w-[min(92vw,420px)] rounded-r-none border-r-0",
            className,
          )}
        >
          {side === "bottom" && (
            <div className="mx-auto flex items-center gap-1" aria-hidden="true">
              <span className="h-1 w-12 rounded-full bg-[var(--dial-border-strong)]" />
            </div>
          )}

          <div className="flex items-start justify-between gap-3">
            <div>
              {title && (
                <BaseDialog.Title className="font-[family-name:var(--dial-font-display)] text-base font-bold text-[var(--dial-fg)]">
                  {title}
                </BaseDialog.Title>
              )}
              {description && (
                <BaseDialog.Description className="mt-0.5 text-xs text-[var(--dial-muted)]">
                  {description}
                </BaseDialog.Description>
              )}
            </div>
            <BaseDialog.Close
              aria-label="Close drawer"
              className="dial-tactile dial-focus-ring inline-flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-[var(--dial-radius-sm)] border border-[var(--dial-border)] bg-[var(--dial-recessed)] text-[var(--dial-muted)] hover:text-[var(--dial-fg)]"
            >
              <CloseIcon size={14} />
            </BaseDialog.Close>
          </div>

          <div className="dial-scrollbar flex-1 overflow-y-auto">{children}</div>
        </BaseDialog.Popup>
      </BaseDialog.Portal>
    </BaseDialog.Root>
  );
}
