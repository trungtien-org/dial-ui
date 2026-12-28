/**
 * @registry
 * name="leaderboard"
 * type="block"
 * title="Leaderboard"
 * description="Precision hardware performance standings rack with rank badges, segmented score meters, and metric sorting."
 * dependencies="clsx,tailwind-merge"
 */

import * as React from "react";
import { cn } from "../lib/cn";
import { useDial } from "../provider/DialProvider";

export interface LeaderboardEntry {
  id: string;
  name: string;
  callsign: string;
  score: number;
  latencyMs: number;
}

export interface LeaderboardProps extends React.HTMLAttributes<HTMLDivElement> {
  entries?: LeaderboardEntry[];
  title?: string;
}

const DEFAULT_ENTRIES: LeaderboardEntry[] = [
  { id: "l1", name: "Gemini Neon DSP", callsign: "ENG-01", score: 98.4, latencyMs: 14 },
  { id: "l2", name: "Eurorack Synth Core", callsign: "ENG-02", score: 95.1, latencyMs: 19 },
  { id: "l3", name: "Field OP-1 Pipeline", callsign: "ENG-03", score: 91.7, latencyMs: 22 },
  { id: "l4", name: "Avionics HUD Bus", callsign: "ENG-04", score: 88.2, latencyMs: 31 },
];

export function Leaderboard({
  entries = DEFAULT_ENTRIES,
  title = "BENCHMARK STANDINGS",
  className,
  ...props
}: LeaderboardProps) {
  const { playSound } = useDial();
  const [sortBy, setSortBy] = React.useState<"score" | "latency">("score");

  const sorted = React.useMemo(
    () =>
      [...entries].sort((a, b) =>
        sortBy === "score" ? b.score - a.score : a.latencyMs - b.latencyMs,
      ),
    [entries, sortBy],
  );

  return (
    <div className={cn("dial-panel flex flex-col gap-3 p-4", className)} {...props}>
      <div className="flex items-center justify-between gap-2">
        <span className="dial-etched">{title}</span>
        <div className="dial-recessed inline-flex p-0.5">
          {(["score", "latency"] as const).map((k) => (
            <button
              key={k}
              type="button"
              onClick={() => {
                playSound("detent", 0.6);
                setSortBy(k);
              }}
              className={cn(
                "cursor-pointer rounded-[var(--dial-radius-sm)] px-2 py-0.5 font-[family-name:var(--dial-font-mono)] text-[10px] font-semibold uppercase",
                sortBy === k
                  ? "bg-[var(--dial-accent)] text-[var(--dial-accent-fg)]"
                  : "text-[var(--dial-muted)]",
              )}
            >
              {k}
            </button>
          ))}
        </div>
      </div>

      <div className="flex flex-col gap-2">
        {sorted.map((entry, idx) => (
          <div
            key={entry.id}
            className="dial-recessed flex items-center gap-3 px-3 py-2 text-xs"
          >
            <span
              className={cn(
                "dial-tabular flex h-6 w-6 shrink-0 items-center justify-center rounded-full font-[family-name:var(--dial-font-mono)] text-[11px] font-bold",
                idx === 0
                  ? "bg-[var(--dial-accent)] text-[var(--dial-accent-fg)]"
                  : "bg-[var(--dial-surface)] text-[var(--dial-fg)]",
              )}
            >
              {idx + 1}
            </span>
            <div className="min-w-0 flex-1">
              <div className="flex items-center justify-between gap-2">
                <span className="truncate font-semibold text-[var(--dial-fg)]">{entry.name}</span>
                <span className="dial-tabular font-[family-name:var(--dial-font-mono)] text-[11px] font-bold text-[var(--dial-fg)]">
                  {sortBy === "score" ? `${entry.score.toFixed(1)} PTS` : `${entry.latencyMs} ms`}
                </span>
              </div>
              <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-[var(--dial-track-bg)]">
                <div
                  className="h-full rounded-full bg-[var(--dial-accent)]"
                  style={{ width: `${Math.min(100, entry.score)}%` }}
                />
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
