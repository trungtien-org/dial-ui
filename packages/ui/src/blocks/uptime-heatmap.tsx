/**
 * @registry
 * name="uptime-heatmap"
 * type="block"
 * title="UptimeHeatmap"
 * description="90-day luminous hardware LED uptime matrix with hover/focus telemetry inspector showing uptime percentage and incident count."
 * dependencies="clsx,tailwind-merge"
 */

import * as React from "react";
import { cn } from "../lib/cn";

export interface UptimeDay {
  day: number;
  dateLabel: string;
  uptimePct: number;
  incidents: number;
}

export interface UptimeHeatmapProps extends React.HTMLAttributes<HTMLDivElement> {
  days?: UptimeDay[];
  serviceName?: string;
}

function generateDefaultDays(): UptimeDay[] {
  return Array.from({ length: 90 }, (_, i) => {
    const seed = (i * 19 + 7) % 31;
    const isFault = i === 27 || i === 68;
    const isDegraded = seed === 3 || seed === 17;
    const uptimePct = isFault ? 96.4 : isDegraded ? 99.2 : 100;
    return {
      day: i + 1,
      dateLabel: `D-${String(90 - i).padStart(2, "0")}`,
      uptimePct,
      incidents: isFault ? 2 : isDegraded ? 1 : 0,
    };
  });
}

export function UptimeHeatmap({
  days,
  serviceName = "TELEMETRY CORE · 90-DAY LED MATRIX",
  className,
  ...props
}: UptimeHeatmapProps) {
  const data = React.useMemo(() => days ?? generateDefaultDays(), [days]);
  const [active, setActive] = React.useState<UptimeDay | null>(data[data.length - 1] ?? null);

  const avg = (data.reduce((acc, d) => acc + d.uptimePct, 0) / Math.max(1, data.length)).toFixed(2);

  return (
    <div className={cn("dial-panel flex flex-col gap-3 p-4", className)} {...props}>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <span className="dial-etched">{serviceName}</span>
          <div className="dial-tabular font-[family-name:var(--dial-font-mono)] text-sm font-bold text-[var(--dial-success)]">
            {avg}% NOMINAL
          </div>
        </div>
        {active && (
          <div className="dial-screen dial-tabular px-2.5 py-1 text-[11px]">
            {active.dateLabel} · {active.uptimePct.toFixed(1)}% · {active.incidents} INC
          </div>
        )}
      </div>

      <div
        className="dial-recessed grid gap-1 p-2.5"
        style={{ gridTemplateColumns: "repeat(18, minmax(0, 1fr))" }}
      >
        {data.map((d) => {
          const color =
            d.uptimePct < 98
              ? "var(--dial-danger)"
              : d.uptimePct < 99.8
                ? "var(--dial-warning)"
                : "var(--dial-success)";
          const isSelected = active?.day === d.day;
          return (
            <button
              key={d.day}
              type="button"
              onMouseEnter={() => setActive(d)}
              onFocus={() => setActive(d)}
              aria-label={`${d.dateLabel}: ${d.uptimePct}% uptime, ${d.incidents} incidents`}
              className={cn(
                "h-4 w-full cursor-pointer rounded-[2px] transition-transform hover:scale-110",
                isSelected && "ring-2 ring-[var(--dial-fg)]",
              )}
              style={{
                backgroundColor: color,
                opacity: d.uptimePct === 100 ? 0.85 : 1,
              }}
            />
          );
        })}
      </div>

      <div className="flex items-center justify-between font-[family-name:var(--dial-font-mono)] text-[11px] text-[var(--dial-muted)]">
        <span>90 DAYS AGO</span>
        <div className="flex items-center gap-3">
          <span className="inline-flex items-center gap-1">
            <span className="h-2 w-2 rounded-xs bg-[var(--dial-success)]" /> 100%
          </span>
          <span className="inline-flex items-center gap-1">
            <span className="h-2 w-2 rounded-xs bg-[var(--dial-warning)]" /> DEGRADED
          </span>
          <span className="inline-flex items-center gap-1">
            <span className="h-2 w-2 rounded-xs bg-[var(--dial-danger)]" /> FAULT
          </span>
        </div>
        <span>TODAY</span>
      </div>
    </div>
  );
}
