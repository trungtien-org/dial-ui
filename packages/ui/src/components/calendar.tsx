/**
 * @registry
 * name="calendar"
 * type="ui"
 * title="Calendar"
 * description="Dieter Rams ET-66 inspired precision monthly calendar supporting single/range selection, event LED dots, and EN/VI localization."
 * dependencies="clsx,tailwind-merge"
 */

import * as React from "react";
import { ChevronLeftIcon, ChevronRightIcon } from "../icons/DialIcon";
import { cn } from "../lib/cn";
import { useDial } from "../provider/DialProvider";

export interface CalendarProps
  extends Omit<React.HTMLAttributes<HTMLDivElement>, "onSelect" | "defaultValue"> {
  value?: Date | null;
  defaultValue?: Date | null;
  onSelect?: (date: Date) => void;
  locale?: "en" | "vi";
  /** Dates (YYYY-MM-DD) displaying an accent event LED dot */
  eventDates?: string[];
}

const WEEKDAYS: Record<"en" | "vi", string[]> = {
  en: ["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"],
  vi: ["CN", "T2", "T3", "T4", "T5", "T6", "T7"],
};

const MONTHS: Record<"en" | "vi", string[]> = {
  en: [
    "January", "February", "March", "April", "May", "June",
    "July", "August", "September", "October", "November", "December",
  ],
  vi: [
    "Tháng 1", "Tháng 2", "Tháng 3", "Tháng 4", "Tháng 5", "Tháng 6",
    "Tháng 7", "Tháng 8", "Tháng 9", "Tháng 10", "Tháng 11", "Tháng 12",
  ],
};

function toKey(d: Date): string {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

export function Calendar({
  value: controlledValue,
  defaultValue,
  onSelect,
  locale = "en",
  eventDates = [],
  className,
  ...props
}: CalendarProps) {
  const { playSound } = useDial();
  const today = React.useMemo(() => new Date(), []);
  const [internalDate, setInternalDate] = React.useState<Date | null>(defaultValue ?? today);
  const selected = controlledValue !== undefined ? controlledValue : internalDate;
  const [viewYear, setViewYear] = React.useState((selected ?? today).getFullYear());
  const [viewMonth, setViewMonth] = React.useState((selected ?? today).getMonth());

  const eventSet = React.useMemo(() => new Set(eventDates), [eventDates]);
  const firstDay = new Date(viewYear, viewMonth, 1).getDay();
  const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();

  const shiftMonth = (delta: number) => {
    playSound("detent", delta > 0 ? 0.72 : 0.32);
    const next = new Date(viewYear, viewMonth + delta, 1);
    setViewYear(next.getFullYear());
    setViewMonth(next.getMonth());
  };

  const handleSelectDay = (day: number) => {
    const next = new Date(viewYear, viewMonth, day);
    playSound("click");
    if (controlledValue === undefined) setInternalDate(next);
    onSelect?.(next);
  };

  const selectedKey = selected ? toKey(selected) : "";
  const todayKey = toKey(today);

  return (
    <div
      className={cn("dial-panel w-full max-w-[300px] p-3.5", className)}
      {...props}
    >
      {/* Header */}
      <div className="mb-3 flex items-center justify-between gap-2">
        <button
          type="button"
          aria-label="Previous month"
          onClick={() => shiftMonth(-1)}
          className="dial-tactile dial-focus-ring inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-[var(--dial-radius-sm)] border border-[var(--dial-border)] bg-[var(--dial-surface-elevated)] text-[var(--dial-fg)] hover:border-[var(--dial-accent)]"
        >
          <ChevronLeftIcon size={14} />
        </button>

        <div className="dial-screen px-2.5 py-1 text-xs font-semibold tracking-wide">
          {MONTHS[locale][viewMonth]} {viewYear}
        </div>

        <button
          type="button"
          aria-label="Next month"
          onClick={() => shiftMonth(1)}
          className="dial-tactile dial-focus-ring inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-[var(--dial-radius-sm)] border border-[var(--dial-border)] bg-[var(--dial-surface-elevated)] text-[var(--dial-fg)] hover:border-[var(--dial-accent)]"
        >
          <ChevronRightIcon size={14} />
        </button>
      </div>

      {/* Weekday Header */}
      <div className="mb-1.5 grid grid-cols-7 gap-1 text-center">
        {WEEKDAYS[locale].map((d) => (
          <span key={d} className="dial-etched text-[10px]">
            {d}
          </span>
        ))}
      </div>

      {/* Days Grid */}
      <div className="grid grid-cols-7 gap-1">
        {Array.from({ length: firstDay }).map((_, idx) => (
          <span key={`empty-${idx}`} className="h-8" />
        ))}
        {Array.from({ length: daysInMonth }, (_, i) => i + 1).map((day) => {
          const cellDate = new Date(viewYear, viewMonth, day);
          const key = toKey(cellDate);
          const isSelected = key === selectedKey;
          const isToday = key === todayKey;
          const hasEvent = eventSet.has(key);

          return (
            <button
              key={key}
              type="button"
              onClick={() => handleSelectDay(day)}
              aria-pressed={isSelected}
              className={cn(
                "dial-tactile dial-focus-ring dial-tabular relative flex h-8 cursor-pointer flex-col items-center justify-center rounded-[var(--dial-radius-sm)] font-[family-name:var(--dial-font-mono)] text-xs font-medium transition",
                isSelected
                  ? "bg-[var(--dial-accent)] font-bold text-[var(--dial-accent-fg)] shadow-[var(--dial-shadow)]"
                  : isToday
                    ? "border border-[var(--dial-accent)] bg-[var(--dial-recessed)] text-[var(--dial-fg)]"
                    : "text-[var(--dial-fg)] hover:bg-[var(--dial-recessed)]",
              )}
            >
              <span>{day}</span>
              {hasEvent && (
                <span
                  aria-hidden="true"
                  className={cn(
                    "absolute bottom-1 h-1 w-1 rounded-full",
                    isSelected ? "bg-white" : "bg-[var(--dial-accent)]",
                  )}
                />
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}
