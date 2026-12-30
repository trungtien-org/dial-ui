/**
 * @registry
 * name="command-menu"
 * type="ui"
 * title="CommandMenu"
 * description="Keyboard-first hardware command palette with Cmd/Ctrl+K binding, grouped search, and keycap shortcuts."
 * dependencies="clsx,tailwind-merge"
 */

import * as React from "react";
import { CloseIcon, SearchIcon } from "../icons/DialIcon";
import { cn } from "../lib/cn";
import { useDial } from "../provider/DialProvider";
import { Kbd } from "./kbd";

export interface CommandItem {
  id: string;
  label: string;
  group?: string;
  shortcut?: string;
  description?: string;
  onSelect?: () => void;
}

export interface CommandMenuProps {
  items: CommandItem[];
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  enableHotkey?: boolean;
  placeholder?: string;
  triggerLabel?: string;
  className?: string;
}

export function CommandMenu({
  items,
  open: controlledOpen,
  onOpenChange,
  enableHotkey = false,
  placeholder = "Type a hardware command or module...",
  triggerLabel = "Command Palette",
  className,
}: CommandMenuProps) {
  const { playSound } = useDial();
  const [internalOpen, setInternalOpen] = React.useState(false);
  const [query, setQuery] = React.useState("");
  const [activeIndex, setActiveIndex] = React.useState(0);
  const triggerRef = React.useRef<HTMLButtonElement | null>(null);
  const inputRef = React.useRef<HTMLInputElement | null>(null);

  const open = controlledOpen !== undefined ? controlledOpen : internalOpen;
  const setOpen = React.useCallback(
    (next: boolean) => {
      if (controlledOpen === undefined) setInternalOpen(next);
      onOpenChange?.(next);
      if (!next) {
        setQuery("");
        setActiveIndex(0);
        window.setTimeout(() => triggerRef.current?.focus(), 0);
      }
    },
    [controlledOpen, onOpenChange],
  );

  React.useEffect(() => {
    if (!open) return;
    inputRef.current?.focus();
    const onEsc = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        setOpen(false);
      }
    };
    window.addEventListener("keydown", onEsc);
    return () => window.removeEventListener("keydown", onEsc);
  }, [open, setOpen]);

  React.useEffect(() => {
    if (!enableHotkey) return;
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setOpen(!open);
      } else if (e.key === "Escape" && open) {
        setOpen(false);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [enableHotkey, open, setOpen]);

  const filtered = React.useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return items;
    return items.filter((item) =>
      `${item.label} ${item.group ?? ""} ${item.description ?? ""}`.toLowerCase().includes(q),
    );
  }, [items, query]);

  const runItem = (item: CommandItem) => {
    playSound("detent", 0.8);
    item.onSelect?.();
    setOpen(false);
  };

  return (
    <div className={cn("inline-flex", className)}>
      <button
        ref={triggerRef}
        type="button"
        onClick={() => {
          playSound("click");
          setOpen(true);
        }}
        className="dial-recessed dial-focus-ring inline-flex h-9 cursor-pointer items-center gap-3 px-3 text-xs text-[var(--dial-muted)] hover:border-[var(--dial-accent)] hover:text-[var(--dial-fg)]"
      >
        <SearchIcon size={14} />
        <span>{triggerLabel}</span>
        <span className="ml-2 flex items-center gap-1">
          <Kbd>⌘</Kbd>
          <Kbd>K</Kbd>
        </span>
      </button>

      {open && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Command menu"
          className="fixed inset-0 z-50 flex items-start justify-center px-4 pt-[12vh]"
        >
          <button
            type="button"
            aria-label="Dismiss command menu"
            onClick={() => setOpen(false)}
            className="fixed inset-0 cursor-default bg-black/55 backdrop-blur-[2px]"
          />
          <div
            className="dial-panel-elevated relative z-10 w-full max-w-lg overflow-hidden"
            onKeyDown={(e) => {
              if (e.key === "Escape") setOpen(false);
              if (e.key === "ArrowDown") {
                e.preventDefault();
                setActiveIndex((i) => Math.min(filtered.length - 1, i + 1));
              }
              if (e.key === "ArrowUp") {
                e.preventDefault();
                setActiveIndex((i) => Math.max(0, i - 1));
              }
              if (e.key === "Enter" && filtered[activeIndex]) {
                e.preventDefault();
                runItem(filtered[activeIndex]);
              }
            }}
          >
            <div className="flex items-center gap-2.5 border-b border-[var(--dial-border)] px-3.5 py-2.5">
              <SearchIcon size={16} className="text-[var(--dial-accent)]" />
              <input
                ref={inputRef}
                type="text"
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value);
                  setActiveIndex(0);
                }}
                placeholder={placeholder}
                className="dial-focus-ring w-full bg-transparent text-sm text-[var(--dial-fg)] placeholder:text-[var(--dial-muted)]"
              />
              <button
                type="button"
                aria-label="Close command menu"
                onClick={() => setOpen(false)}
                className="inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-[var(--dial-radius-sm)] text-[var(--dial-muted)] hover:bg-[var(--dial-recessed)]"
              >
                <CloseIcon size={14} />
              </button>
            </div>

            <div className="dial-scrollbar max-h-72 overflow-y-auto p-2">
              {filtered.length === 0 ? (
                <div className="py-8 text-center font-[family-name:var(--dial-font-mono)] text-xs text-[var(--dial-muted)]">
                  NO MATCHING COMMANDS
                </div>
              ) : (
                filtered.map((item, idx) => (
                  <button
                    key={item.id}
                    type="button"
                    onMouseEnter={() => setActiveIndex(idx)}
                    onClick={() => runItem(item)}
                    className={cn(
                      "flex w-full cursor-pointer items-center justify-between gap-3 rounded-[var(--dial-radius-sm)] px-3 py-2 text-left transition",
                      idx === activeIndex
                        ? "bg-[var(--dial-accent)] text-[var(--dial-accent-fg)]"
                        : "text-[var(--dial-fg)] hover:bg-[var(--dial-recessed)]",
                    )}
                  >
                    <div className="min-w-0">
                      <div className="truncate text-xs font-semibold">{item.label}</div>
                      {item.description && (
                        <div className="truncate text-[11px] opacity-75">{item.description}</div>
                      )}
                    </div>
                    <div className="flex shrink-0 items-center gap-2">
                      {item.group && (
                        <span className="font-[family-name:var(--dial-font-mono)] text-[11px] uppercase opacity-70">
                          {item.group}
                        </span>
                      )}
                      {item.shortcut && <Kbd>{item.shortcut}</Kbd>}
                    </div>
                  </button>
                ))
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
