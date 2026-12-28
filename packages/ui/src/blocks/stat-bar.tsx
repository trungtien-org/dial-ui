/**
 * @registry
 * name="stat-bar"
 * type="block"
 * title="StatBar"
 * description="Multi-metric anodized telemetry KPI strip featuring tabular numeric readouts, delta indicators, and micro bar gauges."
 * dependencies="clsx,tailwind-merge"
 */

import * as React from "react";
import { cn } from "../lib/cn";

export interface StatBarItem {
  id: string;
  label: string;
  value: string;
  delta?: string;
  positive?: boolean;
  fillPct?: number;
}

export interface StatBarProps extends React.HTMLAttributes<HTMLDivElement> {
  stats?: StatBarItem[];
}

const DEFAULT_STATS: StatBarItem[] = [
  { id: "s1", label: "THROUGHPUT", value: "14.8k/s", delta: "+12.4%", positive: true, fillPct: 78 },
  { id: "s2", label: "P99 LATENCY", value: "18.2 ms", delta: "-4.1%", positive: true, fillPct: 32 },
  { id: "s3", label: "BUS VOLTAGE", value: "12.04 V", delta: "±0.02V", positive: true, fillPct: 92 },
  { id: "s4", label: "FAULT RATE", value: "0.02%", delta: "+0.01%", positive: false, fillPct: 12 },
];

export function StatBar({ stats = DEFAULT_STATS, className, ...props }: StatBarProps) {
  return (
    <div
      className={cn("grid gap-2.5 sm:grid-cols-2 lg:grid-cols-4", className)}
      {...props}
    >
      {stats.map((item) => (
        <div key={item.id} className="dial-panel flex flex-col gap-1.5 p-3">
          <div className="flex items-center justify-between gap-2">
            <span className="dial-etched">{item.label}</span>
            {item.delta && (
              <span
                className={cn(
                  "dial-tabular font-[family-name:var(--dial-font-mono)] text-[10px] font-bold",
                  item.positive ? "text-[var(--dial-success)]" : "text-[var(--dial-danger)]",
                )}
              >
                {item.delta}
              </span>
            )}
          </div>
          <div className="dial-tabular font-[family-name:var(--dial-font-mono)] text-lg font-bold text-[var(--dial-fg)]">
            {item.value}
          </div>
          {item.fillPct !== undefined && (
            <div className="h-1.5 w-full overflow-hidden rounded-full bg-[var(--dial-track-bg)]">
              <div
                className="h-full rounded-full bg-[var(--dial-accent)]"
                style={{ width: `${Math.max(4, Math.min(100, item.fillPct))}%` }}
              />
            </div>
          )}
        </div>
      ))}
    </div>
  );
}
