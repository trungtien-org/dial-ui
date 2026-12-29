/**
 * @registry
 * name="timeline"
 * type="block"
 * title="Timeline"
 * description="Precision technical event log and calibration rail displaying timestamped milestones, status LEDs, and metadata."
 * dependencies="clsx,tailwind-merge"
 */

import * as React from "react";
import { cn } from "../lib/cn";

export interface TimelineEntry {
  id: string;
  timestamp: string;
  title: string;
  detail: string;
  tone?: "nominal" | "accent" | "warning" | "danger";
  tag?: string;
}

export interface TimelineProps extends React.HTMLAttributes<HTMLDivElement> {
  entries?: TimelineEntry[];
  title?: string;
}

const DEFAULT_ENTRIES: TimelineEntry[] = [
  {
    id: "t1",
    timestamp: "14:02:18.42",
    title: "Firmware v2.0.4 flashed to DSP bank",
    detail: "CRC-32 checksum verified across 4 parallel audio cores.",
    tone: "nominal",
    tag: "SYNC",
  },
  {
    id: "t2",
    timestamp: "14:05:41.09",
    title: "Thermal drift threshold warning",
    detail: "Chassis temp reached 49.2°C; auto fan curve stepped to 60%.",
    tone: "warning",
    tag: "THERM",
  },
  {
    id: "t3",
    timestamp: "14:09:12.88",
    title: "Patch preset B-04 recalled",
    detail: "FM harmonic index locked at 0.72 · Master bus nominal.",
    tone: "accent",
    tag: "PATCH",
  },
];

export function Timeline({
  entries = DEFAULT_ENTRIES,
  title = "INSTRUMENT EVENT LOG",
  className,
  ...props
}: TimelineProps) {
  return (
    <div className={cn("dial-panel flex flex-col gap-3 p-4", className)} {...props}>
      <span className="dial-etched">{title}</span>
      <ol className="relative ml-2.5 flex flex-col gap-4 border-l border-[var(--dial-border-strong)] pl-5">
        {entries.map((entry) => {
          const dotColor =
            entry.tone === "nominal"
              ? "var(--dial-success)"
              : entry.tone === "warning"
                ? "var(--dial-warning)"
                : entry.tone === "danger"
                  ? "var(--dial-danger)"
                  : "var(--dial-accent)";
          return (
            <li key={entry.id} className="relative">
              <span
                aria-hidden="true"
                className="absolute -left-[25px] top-1 h-2.5 w-2.5 rounded-full border-2 border-[var(--dial-surface)]"
                style={{ backgroundColor: dotColor, boxShadow: `0 0 8px ${dotColor}` }}
              />
              <div className="flex flex-wrap items-center gap-2">
                <span className="dial-tabular font-[family-name:var(--dial-font-mono)] text-[11px] font-semibold text-[var(--dial-muted)]">
                  {entry.timestamp}
                </span>
                {entry.tag && (
                  <span className="rounded bg-[var(--dial-recessed)] px-1.5 py-0.5 font-[family-name:var(--dial-font-mono)] text-[11px] font-bold text-[var(--dial-fg)]">
                    {entry.tag}
                  </span>
                )}
              </div>
              <div className="mt-0.5 text-xs font-semibold text-[var(--dial-fg)]">
                {entry.title}
              </div>
              <p className="mt-0.5 text-xs text-[var(--dial-muted)] leading-relaxed">
                {entry.detail}
              </p>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
