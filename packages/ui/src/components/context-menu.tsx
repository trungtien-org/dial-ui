/**
 * @registry
 * name="context-menu"
 * type="ui"
 * title="ContextMenu & Menubar"
 * description="Right-click machined hardware context menu and instrument top menubar with shortcuts and destructive actions."
 * dependencies="clsx,tailwind-merge"
 */

import * as React from "react";
import { cn } from "../lib/cn";
import { useDial } from "../provider/DialProvider";
import { Kbd } from "./kbd";

export interface ContextMenuEntry {
  id: string;
  label?: string;
  shortcut?: string;
  danger?: boolean;
  divider?: boolean;
  onSelect?: () => void;
}

export interface ContextMenuProps {
  items: ContextMenuEntry[];
  children: React.ReactNode;
  className?: string;
}

export function ContextMenu({ items, children, className }: ContextMenuProps) {
  const { playSound } = useDial();
  const [pos, setPos] = React.useState<{ x: number; y: number } | null>(null);
  const containerRef = React.useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    if (!pos) return;
    const close = () => setPos(null);
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setPos(null);
    };
    window.addEventListener("mousedown", close);
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("mousedown", close);
      window.removeEventListener("keydown", onKey);
    };
  }, [pos]);

  return (
    <div
      ref={containerRef}
      onContextMenu={(e) => {
        e.preventDefault();
        playSound("click");
        const rect = containerRef.current?.getBoundingClientRect();
        setPos({
          x: rect ? e.clientX - rect.left : e.clientX,
          y: rect ? e.clientY - rect.top : e.clientY,
        });
      }}
      className={cn("relative", className)}
    >
      {children}
      {pos && (
        <div
          role="menu"
          onMouseDown={(e) => e.stopPropagation()}
          className="dial-panel-elevated absolute z-50 min-w-[200px] p-1.5"
          style={{ left: Math.max(8, pos.x), top: Math.max(8, pos.y) }}
        >
          {items.map((entry) =>
            entry.divider ? (
              <div key={entry.id} className="my-1 h-px bg-[var(--dial-border)]" />
            ) : (
              <button
                key={entry.id}
                type="button"
                role="menuitem"
                onClick={() => {
                  playSound("detent", 0.6);
                  entry.onSelect?.();
                  setPos(null);
                }}
                className={cn(
                  "flex w-full cursor-pointer items-center justify-between gap-4 rounded-[var(--dial-radius-sm)] px-2.5 py-1.5 text-left text-xs transition",
                  entry.danger
                    ? "text-[var(--dial-danger)] hover:bg-[var(--dial-danger)] hover:text-white"
                    : "text-[var(--dial-fg)] hover:bg-[var(--dial-recessed)]",
                )}
              >
                <span>{entry.label}</span>
                {entry.shortcut && <Kbd>{entry.shortcut}</Kbd>}
              </button>
            ),
          )}
        </div>
      )}
    </div>
  );
}

export interface MenubarMenu {
  id: string;
  label: string;
  items: ContextMenuEntry[];
}

export function Menubar({
  menus,
  className,
}: {
  menus: MenubarMenu[];
  className?: string;
}) {
  const { playSound } = useDial();
  const [openId, setOpenId] = React.useState<string | null>(null);
  const barRef = React.useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    const onDoc = (e: MouseEvent) => {
      if (!barRef.current?.contains(e.target as Node)) setOpenId(null);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" && openId !== null) setOpenId(null);
    };
    document.addEventListener("mousedown", onDoc);
    window.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDoc);
      window.removeEventListener("keydown", onKey);
    };
  }, [openId]);

  return (
    <div
      ref={barRef}
      role="menubar"
      className={cn("dial-panel inline-flex items-center gap-1 p-1", className)}
    >
      {menus.map((menu) => {
        const isOpen = openId === menu.id;
        return (
          <div key={menu.id} className="relative">
            <button
              type="button"
              role="menuitem"
              aria-expanded={isOpen}
              onClick={() => {
                playSound("click");
                setOpenId(isOpen ? null : menu.id);
              }}
              className={cn(
                "dial-focus-ring cursor-pointer rounded-[var(--dial-radius-sm)] px-2.5 py-1 font-[family-name:var(--dial-font-mono)] text-xs font-semibold transition",
                isOpen
                  ? "bg-[var(--dial-accent)] text-[var(--dial-accent-fg)]"
                  : "text-[var(--dial-fg)] hover:bg-[var(--dial-recessed)]",
              )}
            >
              {menu.label}
            </button>
            {isOpen && (
              <div
                role="menu"
                className="dial-panel-elevated absolute left-0 top-[calc(100%+6px)] z-50 min-w-[190px] p-1.5"
              >
                {menu.items.map((item) =>
                  item.divider ? (
                    <div key={item.id} className="my-1 h-px bg-[var(--dial-border)]" />
                  ) : (
                    <button
                      key={item.id}
                      type="button"
                      role="menuitem"
                      onClick={() => {
                        playSound("detent", 0.55);
                        item.onSelect?.();
                        setOpenId(null);
                      }}
                      className={cn(
                        "flex w-full cursor-pointer items-center justify-between gap-3 rounded-[var(--dial-radius-sm)] px-2.5 py-1.5 text-left text-xs",
                        item.danger
                          ? "text-[var(--dial-danger)] hover:bg-[var(--dial-danger)] hover:text-white"
                          : "text-[var(--dial-fg)] hover:bg-[var(--dial-recessed)]",
                      )}
                    >
                      <span>{item.label}</span>
                      {item.shortcut && <Kbd>{item.shortcut}</Kbd>}
                    </button>
                  ),
                )}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
