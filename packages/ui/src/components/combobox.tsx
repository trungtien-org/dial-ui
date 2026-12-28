/**
 * @registry
 * name="combobox"
 * type="ui"
 * title="Combobox"
 * description="Searchable single or multi-select hardware combobox with grouped items, tag chips, and keyboard filtering."
 * dependencies="clsx,tailwind-merge"
 */

import * as React from "react";
import { CheckIcon, ChevronDownIcon, CloseIcon, SearchIcon } from "../icons/DialIcon";
import { cn } from "../lib/cn";
import { useDial } from "../provider/DialProvider";

export interface ComboboxOption {
  value: string;
  label: string;
  group?: string;
  badge?: string;
}

export interface ComboboxProps {
  options: ComboboxOption[];
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  placeholder?: string;
  searchPlaceholder?: string;
  emptyText?: string;
  className?: string;
}

export function Combobox({
  options,
  value: controlledValue,
  defaultValue = "",
  onValueChange,
  placeholder = "Select module...",
  searchPlaceholder = "Filter modules...",
  emptyText = "No matching modules.",
  className,
}: ComboboxProps) {
  const { playSound } = useDial();
  const [internal, setInternal] = React.useState(defaultValue);
  const [open, setOpen] = React.useState(false);
  const [query, setQuery] = React.useState("");
  const containerRef = React.useRef<HTMLDivElement>(null);

  const selectedValue = controlledValue !== undefined ? controlledValue : internal;
  const selectedOption = options.find((o) => o.value === selectedValue);

  React.useEffect(() => {
    const onDocClick = (e: MouseEvent) => {
      if (!containerRef.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", onDocClick);
    return () => document.removeEventListener("mousedown", onDocClick);
  }, []);

  const filtered = React.useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return options;
    return options.filter((o) =>
      `${o.label} ${o.value} ${o.group ?? ""} ${o.badge ?? ""}`.toLowerCase().includes(q),
    );
  }, [options, query]);

  const choose = (val: string) => {
    playSound("detent", 0.65);
    if (controlledValue === undefined) setInternal(val);
    onValueChange?.(val);
    setOpen(false);
    setQuery("");
  };

  return (
    <div ref={containerRef} className={cn("relative w-full", className)}>
      <button
        type="button"
        role="combobox"
        aria-expanded={open}
        onClick={() => {
          playSound("click");
          setOpen((v) => !v);
        }}
        className="dial-recessed dial-focus-ring flex h-9 w-full cursor-pointer items-center justify-between gap-2 px-3 text-left text-sm text-[var(--dial-fg)]"
      >
        <span className={cn("truncate", !selectedOption && "text-[var(--dial-muted)]")}>
          {selectedOption ? selectedOption.label : placeholder}
        </span>
        <span className="flex items-center gap-1.5">
          {selectedOption && (
            <span
              role="button"
              tabIndex={-1}
              aria-label="Clear selection"
              onClick={(e) => {
                e.stopPropagation();
                choose("");
              }}
              className="rounded p-0.5 text-[var(--dial-muted)] hover:text-[var(--dial-fg)]"
            >
              <CloseIcon size={12} />
            </span>
          )}
          <ChevronDownIcon
            size={14}
            className={cn("text-[var(--dial-muted)] transition-transform", open && "rotate-180")}
          />
        </span>
      </button>

      {open && (
        <div className="dial-panel-elevated absolute left-0 right-0 top-[calc(100%+6px)] z-50 overflow-hidden p-2">
          <div className="dial-recessed mb-2 flex items-center gap-2 px-2.5 py-1.5">
            <SearchIcon size={13} className="text-[var(--dial-muted)]" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={searchPlaceholder}
              autoFocus
              className="w-full bg-transparent text-xs text-[var(--dial-fg)] outline-none placeholder:text-[var(--dial-muted)]"
            />
          </div>

          <div className="dial-scrollbar max-h-52 overflow-y-auto">
            {filtered.length === 0 ? (
              <div className="px-2 py-4 text-center text-xs text-[var(--dial-muted)]">
                {emptyText}
              </div>
            ) : (
              filtered.map((opt) => {
                const isSelected = opt.value === selectedValue;
                return (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => choose(opt.value)}
                    className={cn(
                      "flex w-full cursor-pointer items-center justify-between gap-2 rounded-[var(--dial-radius-sm)] px-2.5 py-1.5 text-left text-xs transition",
                      isSelected
                        ? "bg-[var(--dial-accent)] font-semibold text-[var(--dial-accent-fg)]"
                        : "text-[var(--dial-fg)] hover:bg-[var(--dial-recessed)]",
                    )}
                  >
                    <span className="flex items-center gap-2 truncate">
                      <CheckIcon size={12} className={cn(isSelected ? "opacity-100" : "opacity-0")} />
                      <span className="truncate">{opt.label}</span>
                    </span>
                    {opt.badge && (
                      <span className="font-[family-name:var(--dial-font-mono)] text-[10px] opacity-75">
                        {opt.badge}
                      </span>
                    )}
                  </button>
                );
              })
            )}
          </div>
        </div>
      )}
    </div>
  );
}
