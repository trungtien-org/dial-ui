/**
 * @registry
 * name="execution-trace"
 * type="block"
 * title="ExecutionTrace"
 * description="Agent execution waterfall analyzer displaying step latency (ms), token counts, status LEDs, and expandable span payloads."
 * dependencies="clsx,tailwind-merge"
 */

import * as React from "react";
import { cn } from "../lib/cn";
import { useDial } from "../provider/DialProvider";

export interface TraceSpan {
  id: string;
  name: string;
  kind: "llm" | "tool" | "guard";
  startMs: number;
  durationMs: number;
  tokens: number;
  status: "ok" | "warn";
  payload: string;
}

export interface ExecutionTraceProps extends React.HTMLAttributes<HTMLDivElement> {
  spans?: TraceSpan[];
  traceId?: string;
}

const DEFAULT_SPANS: TraceSpan[] = [
  { id: "sp1", name: "plan.decompose", kind: "llm", startMs: 0, durationMs: 320, tokens: 412, status: "ok", payload: "{ steps: 4, temperature: 0.2 }" },
  { id: "sp2", name: "tool.read_registry", kind: "tool", startMs: 320, durationMs: 85, tokens: 96, status: "ok", payload: "{ matched: 101, source: 'r/registry.json' }" },
  { id: "sp3", name: "tool.verify_a11y", kind: "guard", startMs: 405, durationMs: 140, tokens: 128, status: "warn", payload: "{ contrastMin: 7.4, warnings: 0 }" },
  { id: "sp4", name: "llm.emit_patch", kind: "llm", startMs: 545, durationMs: 410, tokens: 684, status: "ok", payload: "{ filesEdited: 3, exitCode: 0 }" },
];

export function ExecutionTrace({
  spans = DEFAULT_SPANS,
  traceId = "TRC-94A2",
  className,
  ...props
}: ExecutionTraceProps) {
  const { playSound } = useDial();
  const [selectedId, setSelectedId] = React.useState(spans[0]?.id ?? "");

  const totalMs = Math.max(1, ...spans.map((s) => s.startMs + s.durationMs));
  const totalTokens = spans.reduce((acc, s) => acc + s.tokens, 0);
  const selected = spans.find((s) => s.id === selectedId) ?? spans[0];

  return (
    <div className={cn("dial-panel flex flex-col gap-3 p-4", className)} {...props}>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="dial-etched">EXECUTION TRACE · {traceId}</span>
        <span className="dial-screen dial-tabular px-2.5 py-0.5 text-[11px]">
          {totalMs} ms · {totalTokens} TOK
        </span>
      </div>

      <div className="flex flex-col gap-1.5">
        {spans.map((span) => {
          const leftPct = (span.startMs / totalMs) * 100;
          const widthPct = Math.max(6, (span.durationMs / totalMs) * 100);
          const isSelected = span.id === selected?.id;
          const barColor =
            span.kind === "tool"
              ? "var(--dial-accent-3)"
              : span.kind === "guard"
                ? "var(--dial-warning)"
                : "var(--dial-accent)";

          return (
            <button
              key={span.id}
              type="button"
              onClick={() => {
                playSound("detent", 0.5);
                setSelectedId(span.id);
              }}
              className={cn(
                "dial-recessed flex cursor-pointer flex-col gap-1.5 px-3 py-2 text-left transition",
                isSelected && "border-[var(--dial-accent)] bg-[var(--dial-surface-elevated)]",
              )}
            >
              <div className="flex items-center justify-between gap-2 text-xs">
                <span className="flex items-center gap-2 font-[family-name:var(--dial-font-mono)] font-semibold text-[var(--dial-fg)]">
                  <span
                    className="h-2 w-2 rounded-full"
                    style={{
                      backgroundColor:
                        span.status === "warn" ? "var(--dial-warning)" : "var(--dial-success)",
                    }}
                  />
                  {span.name}
                </span>
                <span className="dial-tabular font-[family-name:var(--dial-font-mono)] text-[10px] text-[var(--dial-muted)]">
                  {span.durationMs}ms · {span.tokens}t
                </span>
              </div>
              <div className="relative h-2 w-full overflow-hidden rounded-full bg-[var(--dial-track-bg)]">
                <div
                  className="absolute inset-y-0 rounded-full"
                  style={{
                    left: `${leftPct}%`,
                    width: `${widthPct}%`,
                    backgroundColor: barColor,
                  }}
                />
              </div>
            </button>
          );
        })}
      </div>

      {selected && (
        <div className="dial-screen px-3 py-2 text-[11px]">
          <div className="mb-0.5 opacity-65">SPAN PAYLOAD · {selected.name}</div>
          <code>{selected.payload}</code>
        </div>
      )}
    </div>
  );
}
