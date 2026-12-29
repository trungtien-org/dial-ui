/**
 * @registry
 * name="ai-agent-card"
 * type="block"
 * title="AiAgentCard"
 * description="Tactile hardware AI Agent telemetry module displaying live thinking/tool-call/streaming states, token throughput, and halt/resume controls."
 * dependencies="clsx,tailwind-merge"
 */

import * as React from "react";
import { CpuIcon, PauseIcon, PlayIcon, StopIcon } from "../icons/DialIcon";
import { cn } from "../lib/cn";
import { useDial } from "../provider/DialProvider";
import { Badge } from "../components/badge";

export type AgentRunState = "idle" | "thinking" | "tool-call" | "streaming";

export interface AiAgentCardProps extends React.HTMLAttributes<HTMLDivElement> {
  agentName?: string;
  model?: string;
  initialState?: AgentRunState;
}

const STREAM_SNIPPET =
  "Synthesizing rotary detent geometry and checking contrast across 5 hardware eras... OK [12.4ms]";

export function AiAgentCard({
  agentName = "AGENT-DSP-04",
  model = "gemini-4-neon",
  initialState = "tool-call",
  className,
  ...props
}: AiAgentCardProps) {
  const { playSound } = useDial();
  const [state, setState] = React.useState<AgentRunState>(initialState);
  const [tokens, setTokens] = React.useState(1420);

  React.useEffect(() => {
    if (state === "idle") return;
    const id = window.setInterval(() => {
      setTokens((t) => t + (state === "streaming" ? 18 : 6));
    }, 600);
    return () => window.clearInterval(id);
  }, [state]);

  const states: AgentRunState[] = ["idle", "thinking", "tool-call", "streaming"];

  return (
    <div className={cn("dial-panel flex flex-col gap-3.5 p-4", className)} {...props}>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <span className="flex h-9 w-9 items-center justify-center rounded-[var(--dial-radius-sm)] border border-[var(--dial-border-strong)] bg-[var(--dial-recessed)] text-[var(--dial-accent)]">
            <CpuIcon size={18} />
          </span>
          <div>
            <div className="font-[family-name:var(--dial-font-mono)] text-xs font-bold text-[var(--dial-fg)]">
              {agentName}
            </div>
            <div className="font-[family-name:var(--dial-font-mono)] text-[11px] text-[var(--dial-muted)]">
              {model}
            </div>
          </div>
        </div>

        <Badge
          variant={
            state === "idle"
              ? "default"
              : state === "tool-call"
                ? "warning"
                : state === "streaming"
                  ? "success"
                  : "accent"
          }
          dot
        >
          {state}
        </Badge>
      </div>

      {/* OLED Live Stream Readout */}
      <div className="dial-screen flex flex-col gap-1.5 p-3 text-xs">
        <div className="flex items-center justify-between text-[11px] opacity-70">
          <span>
            {state === "tool-call"
              ? "TOOL → verify_contrast(theme='avionics')"
              : state === "thinking"
                ? "REASONING PASS 2/3"
                : state === "streaming"
                  ? "TOKEN STREAM ACTIVE"
                  : "STANDBY · READY FOR DISPATCH"}
          </span>
          <span className="dial-tabular">{tokens.toLocaleString("en-US")} TOK</span>
        </div>
        <p className="font-[family-name:var(--dial-font-mono)] text-[11px] leading-relaxed">
          {state === "idle" ? "> Awaiting next prompt bus command..." : STREAM_SNIPPET}
        </p>
      </div>

      {/* State & Transport Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="dial-recessed inline-flex p-0.5">
          {states.map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => {
                playSound("detent", 0.55);
                setState(s);
              }}
              className={cn(
                "cursor-pointer rounded-[var(--dial-radius-sm)] px-2 py-1 font-[family-name:var(--dial-font-mono)] text-[11px] font-semibold uppercase",
                state === s
                  ? "bg-[var(--dial-accent)] text-[var(--dial-accent-fg)]"
                  : "text-[var(--dial-muted)] hover:text-[var(--dial-fg)]",
              )}
            >
              {s}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            aria-label="Run agent"
            onClick={() => {
              playSound("toggle-on");
              setState("streaming");
            }}
            className="dial-tactile inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-[var(--dial-radius-sm)] border border-[var(--dial-border-strong)] bg-[var(--dial-surface-elevated)] text-[var(--dial-success)]"
          >
            <PlayIcon size={12} />
          </button>
          <button
            type="button"
            aria-label="Pause agent"
            onClick={() => {
              playSound("click");
              setState("thinking");
            }}
            className="dial-tactile inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-[var(--dial-radius-sm)] border border-[var(--dial-border-strong)] bg-[var(--dial-surface-elevated)] text-[var(--dial-warning)]"
          >
            <PauseIcon size={12} />
          </button>
          <button
            type="button"
            aria-label="Stop agent"
            onClick={() => {
              playSound("toggle-off");
              setState("idle");
            }}
            className="dial-tactile inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-[var(--dial-radius-sm)] border border-[var(--dial-border-strong)] bg-[var(--dial-surface-elevated)] text-[var(--dial-danger)]"
          >
            <StopIcon size={12} />
          </button>
        </div>
      </div>
    </div>
  );
}
