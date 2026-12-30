/**
 * @registry
 * name="drawer"
 * type="ui"
 * title="Drawer"
 * description="Slide-up bottom or side mechanical inspection drawer with machined grip bar, backdrop, and keyboard escape."
 * dependencies="clsx,tailwind-merge"
 */

import * as React from "react";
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
  const [internalOpen, setInternalOpen] = React.useState(false);
  const open = controlledOpen !== undefined ? controlledOpen : internalOpen;

  const setOpen = React.useCallback(
    (next: boolean) => {
      if (controlledOpen === undefined) setInternalOpen(next);
      onOpenChange?.(next);
      playSound(next ? "toggle-on" : "toggle-off");
    },
    [controlledOpen, onOpenChange, playSound],
  );

  React.useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, setOpen]);

  return (
    <>
      {trigger && (
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="dial-focus-ring inline-flex cursor-pointer border-0 bg-transparent p-0"
        >
          {trigger}
        </button>
      )}
      {open && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={title ?? "Drawer"}
          className="fixed inset-0 z-50 flex"
        >
          <button
            type="button"
            aria-label="Dismiss drawer"
            onClick={() => setOpen(false)}
            className="dial-overlay-backdrop fixed inset-0 cursor-default bg-black/55 backdrop-blur-[2px]"
          />
          <div
            className={cn(
              "dial-panel-elevated relative z-10 flex flex-col gap-4 p-5",
              side === "bottom"
                ? "dial-drawer-bottom mt-auto w-full rounded-b-none rounded-t-[var(--dial-radius-lg)] border-b-0"
                : "dial-sheet-right ml-auto h-full w-[min(92vw,420px)] rounded-r-none border-r-0",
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
                  <h3 className="font-[family-name:var(--dial-font-display)] text-base font-bold text-[var(--dial-fg)]">
                    {title}
                  </h3>
                )}
                {description && (
                  <p className="mt-0.5 text-xs text-[var(--dial-muted)]">{description}</p>
                )}
              </div>
              <button
                type="button"
                aria-label="Close drawer"
                onClick={() => setOpen(false)}
                className="dial-tactile dial-focus-ring inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-[var(--dial-radius-sm)] border border-[var(--dial-border)] bg-[var(--dial-recessed)] text-[var(--dial-muted)] hover:text-[var(--dial-fg)]"
              >
                <CloseIcon size={14} />
              </button>
            </div>

            <div className="dial-scrollbar flex-1 overflow-y-auto">{children}</div>
          </div>
        </div>
      )}
    </>
  );
}
