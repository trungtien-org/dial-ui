/**
 * @registry
 * name="date-picker"
 * type="ui"
 * title="DatePicker"
 * description="Precision hardware date picker combining a recessed trigger, floating ET-66 Calendar popover, Today shortcut, and clear control."
 * dependencies="clsx,tailwind-merge"
 */

import * as React from "react";
import { CalendarIcon, CloseIcon } from "../icons/DialIcon";
import { cn } from "../lib/cn";
import { useDial } from "../provider/DialProvider";
import { Calendar } from "./calendar";

export interface DatePickerProps {
  value?: Date | null;
  defaultValue?: Date | null;
  onChange?: (date: Date | null) => void;
  locale?: "en" | "vi";
  placeholder?: string;
  className?: string;
}

function formatDate(d: Date, locale: "en" | "vi"): string {
  const dd = String(d.getDate()).padStart(2, "0");
  const mm = String(d.getMonth() + 1).padStart(2, "0");
  const yyyy = d.getFullYear();
  return locale === "vi" ? `${dd}/${mm}/${yyyy}` : `${yyyy}-${mm}-${dd}`;
}

export function DatePicker({
  value: controlledValue,
  defaultValue = null,
  onChange,
  locale = "en",
  placeholder = "Select date...",
  className,
}: DatePickerProps) {
  const { playSound } = useDial();
  const [internal, setInternal] = React.useState<Date | null>(defaultValue);
  const [open, setOpen] = React.useState(false);
  const ref = React.useRef<HTMLDivElement>(null);

  const selected = controlledValue !== undefined ? controlledValue : internal;

  React.useEffect(() => {
    const onDoc = (e: MouseEvent) => {
      if (!ref.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", onDoc);
    return () => document.removeEventListener("mousedown", onDoc);
  }, []);

  const update = (next: Date | null) => {
    if (controlledValue === undefined) setInternal(next);
    onChange?.(next);
  };

  return (
    <div ref={ref} className={cn("relative inline-block w-full max-w-[260px]", className)}>
      <div className="dial-recessed flex h-9 w-full items-center justify-between gap-1 px-1">
        <button
          type="button"
          onClick={() => {
            playSound("click");
            setOpen((v) => !v);
          }}
          className="dial-focus-ring flex h-full min-w-0 flex-1 cursor-pointer items-center gap-2 px-2 text-left text-xs font-medium text-[var(--dial-fg)]"
        >
          <CalendarIcon size={14} className="shrink-0 text-[var(--dial-accent)]" />
          <span
            className={cn(
              "dial-tabular truncate font-[family-name:var(--dial-font-mono)]",
              !selected && "text-[var(--dial-muted)]",
            )}
          >
            {selected ? formatDate(selected, locale) : placeholder}
          </span>
        </button>
        {selected && (
          <button
            type="button"
            aria-label="Clear date"
            onClick={() => {
              playSound("click");
              update(null);
            }}
            className="dial-focus-ring inline-flex h-6 w-6 shrink-0 cursor-pointer items-center justify-center rounded text-[var(--dial-muted)] hover:text-[var(--dial-fg)]"
          >
            <CloseIcon size={12} />
          </button>
        )}
      </div>

      {open && (
        <div className="absolute left-0 top-[calc(100%+6px)] z-50 flex flex-col gap-1.5">
          <Calendar
            value={selected}
            locale={locale}
            onSelect={(d) => {
              update(d);
              setOpen(false);
            }}
          />
          <div className="dial-panel flex items-center justify-between px-3 py-1.5">
            <button
              type="button"
              onClick={() => {
                playSound("detent", 0.7);
                update(new Date());
                setOpen(false);
              }}
              className="cursor-pointer font-[family-name:var(--dial-font-mono)] text-[11px] font-semibold text-[var(--dial-accent)] hover:underline"
            >
              {locale === "vi" ? "HÔM NAY" : "TODAY"}
            </button>
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="cursor-pointer font-[family-name:var(--dial-font-mono)] text-[11px] text-[var(--dial-muted)] hover:text-[var(--dial-fg)]"
            >
              {locale === "vi" ? "ĐÓNG" : "CLOSE"}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
