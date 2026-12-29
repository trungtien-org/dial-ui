/**
 * @registry
 * name="data-flow"
 * type="block"
 * title="DataFlow"
 * description="Interactive hardware signal-routing node graph with smooth bezier bus traces, animated signal pulses, and live node telemetry inspection."
 * dependencies="clsx,tailwind-merge"
 */

import * as React from "react";
import { cn } from "../lib/cn";
import { useDial } from "../provider/DialProvider";

export interface FlowNode {
  id: string;
  label: string;
  kind: "source" | "processor" | "sink";
  metric: string;
  x: number;
  y: number;
}

export interface FlowEdge {
  from: string;
  to: string;
  active?: boolean;
}

export interface DataFlowProps extends React.HTMLAttributes<HTMLDivElement> {
  nodes?: FlowNode[];
  edges?: FlowEdge[];
  title?: string;
}

const DEFAULT_NODES: FlowNode[] = [
  { id: "in", label: "SENSOR BUS", kind: "source", metric: "48 kHz", x: 14, y: 50 },
  { id: "dsp", label: "KALMAN DSP", kind: "processor", metric: "1.2 ms", x: 46, y: 26 },
  { id: "ai", label: "LLM ROUTER", kind: "processor", metric: "142 t/s", x: 46, y: 74 },
  { id: "out", label: "TELEMETRY OUT", kind: "sink", metric: "99.98%", x: 84, y: 50 },
];

const DEFAULT_EDGES: FlowEdge[] = [
  { from: "in", to: "dsp", active: true },
  { from: "in", to: "ai", active: true },
  { from: "dsp", to: "out", active: true },
  { from: "ai", to: "out", active: true },
];

export function DataFlow({
  nodes = DEFAULT_NODES,
  edges = DEFAULT_EDGES,
  title = "SIGNAL TOPOLOGY MATRIX",
  className,
  ...props
}: DataFlowProps) {
  const { playSound } = useDial();
  const [selectedId, setSelectedId] = React.useState<string>(nodes[0]?.id ?? "");
  const [mutedEdges, setMutedEdges] = React.useState<Set<string>>(() => new Set());

  const nodeMap = React.useMemo(() => new Map(nodes.map((n) => [n.id, n])), [nodes]);
  const selectedNode = nodeMap.get(selectedId) ?? nodes[0];

  const toggleEdge = (key: string) => {
    playSound("patch-in");
    setMutedEdges((prev) => {
      const next = new Set(prev);
      if (next.has(key)) next.delete(key);
      else next.add(key);
      return next;
    });
  };

  return (
    <div className={cn("dial-panel flex flex-col gap-3 p-4", className)} {...props}>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="dial-etched">{title}</span>
        {selectedNode && (
          <span className="dial-screen px-2.5 py-0.5 text-[11px] font-semibold">
            {selectedNode.label} · {selectedNode.metric}
          </span>
        )}
      </div>

      <div className="dial-recessed dial-graticule relative h-56 w-full overflow-hidden">
        <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="h-full w-full">
          {edges.map((edge) => {
            const a = nodeMap.get(edge.from);
            const b = nodeMap.get(edge.to);
            if (!a || !b) return null;
            const key = `${edge.from}->${edge.to}`;
            const isMuted = mutedEdges.has(key);
            const cx1 = a.x + (b.x - a.x) * 0.5;
            const d = `M ${a.x} ${a.y} C ${cx1} ${a.y}, ${cx1} ${b.y}, ${b.x} ${b.y}`;
            return (
              <g key={key} onClick={() => toggleEdge(key)} className="cursor-pointer">
                <path
                  d={d}
                  fill="none"
                  stroke={isMuted ? "var(--dial-border-strong)" : "var(--dial-accent)"}
                  strokeWidth={isMuted ? 0.65 : 1.15}
                  strokeDasharray={isMuted ? "2 2" : undefined}
                  opacity={isMuted ? 0.55 : 0.9}
                />
                {!isMuted && (
                  <circle r="1.4" fill="var(--dial-accent-2)">
                    <animateMotion dur="2.2s" repeatCount="indefinite" path={d} />
                  </circle>
                )}
              </g>
            );
          })}
        </svg>

        {nodes.map((node) => {
          const isSelected = node.id === selectedNode?.id;
          return (
            <button
              key={node.id}
              type="button"
              onClick={() => {
                playSound("detent", 0.6);
                setSelectedId(node.id);
              }}
              style={{ left: `calc(${node.x}% - 60px)`, top: `calc(${node.y}% - 22px)`, minWidth: 120 }}
              className={cn(
                "dial-panel dial-tactile dial-focus-ring absolute cursor-pointer px-3 py-1.5 text-left transition-colors",
                isSelected && "border-[var(--dial-accent)] ring-2 ring-[var(--dial-accent)]/30",
              )}
            >
              <div className="flex items-center gap-1.5">
                <span
                  className="h-2 w-2 rounded-full"
                  style={{
                    backgroundColor:
                      node.kind === "source"
                        ? "var(--dial-success)"
                        : node.kind === "sink"
                          ? "var(--dial-accent)"
                          : "var(--dial-accent-3)",
                  }}
                />
                <span className="whitespace-nowrap font-[family-name:var(--dial-font-mono)] text-[11px] font-bold text-[var(--dial-fg)]">
                  {node.label}
                </span>
              </div>
              <div className="dial-tabular mt-0.5 font-[family-name:var(--dial-font-mono)] text-[11px] text-[var(--dial-muted)]">
                {node.metric}
              </div>
            </button>
          );
        })}
      </div>

      <div className="text-[11px] text-[var(--dial-muted)]">
        Click any node to inspect telemetry, or click a signal bus trace to mute/restore routing.
      </div>
    </div>
  );
}
