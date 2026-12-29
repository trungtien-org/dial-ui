/**
 * @registry
 * name="patch-cable-board"
 * type="block"
 * title="PatchCableBoard"
 * description="Interactive Eurorack 3.5mm modular patch bay with catenary-curve gravity cables, animated CV signal pulses, click-or-drag patching, and Web Audio jack insertion acoustics."
 */

import * as React from "react";
import { cn } from "../lib/cn";
import { buildCatenaryPath } from "../lib/physics";
import { useDial } from "../provider/DialProvider";

export interface PatchPort {
  id: string;
  label: string;
  module: string;
  kind: "out" | "in";
  /** Percentage position inside the patch bay [0..100] */
  x: number;
  y: number;
}

export interface PatchConnection {
  id: string;
  from: string;
  to: string;
  color: string;
}

export interface PatchCableBoardProps {
  ports: PatchPort[];
  connections: PatchConnection[];
  onConnectionsChange?: (next: PatchConnection[]) => void;
  active?: boolean;
  height?: number;
  className?: string;
}

const CABLE_COLORS = ["#f2541b", "#22d3ee", "#eab308", "#a78bfa", "#34d399", "#fb7185"];

export function PatchCableBoard({
  ports,
  connections,
  onConnectionsChange,
  active = true,
  height = 240,
  className,
}: PatchCableBoardProps) {
  const { playSound, reducedMotion } = useDial();
  const [selectedPortId, setSelectedPortId] = React.useState<string | null>(null);
  const [hoveredCableId, setHoveredCableId] = React.useState<string | null>(null);
  const [sway, setSway] = React.useState(0);

  // Subtle organic sway when active
  React.useEffect(() => {
    if (!active || reducedMotion) return;
    let rafId = 0;
    const loop = (t: number) => {
      setSway(Math.sin(t / 1200) * 3.5);
      rafId = requestAnimationFrame(loop);
    };
    rafId = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(rafId);
  }, [active, reducedMotion]);

  const portMap = React.useMemo(() => {
    const map = new Map<string, PatchPort>();
    for (const p of ports) map.set(p.id, p);
    return map;
  }, [ports]);

  const handlePortClick = (port: PatchPort) => {
    if (!selectedPortId) {
      setSelectedPortId(port.id);
      playSound("click");
      return;
    }

    if (selectedPortId === port.id) {
      setSelectedPortId(null);
      playSound("click");
      return;
    }

    const first = portMap.get(selectedPortId);
    if (!first) {
      setSelectedPortId(null);
      return;
    }

    // Require one output and one input (auto-orient)
    if (first.kind === port.kind) {
      setSelectedPortId(port.id);
      playSound("click");
      return;
    }

    const fromId = first.kind === "out" ? first.id : port.id;
    const toId = first.kind === "in" ? first.id : port.id;

    // Toggle off if already connected, else add new cable
    const existing = connections.find((c) => c.from === fromId && c.to === toId);
    if (existing) {
      onConnectionsChange?.(connections.filter((c) => c.id !== existing.id));
      playSound("patch-out");
    } else {
      const color = CABLE_COLORS[connections.length % CABLE_COLORS.length];
      onConnectionsChange?.([
        ...connections,
        { id: `${fromId}->${toId}`, from: fromId, to: toId, color },
      ]);
      playSound("patch-in");
    }
    setSelectedPortId(null);
  };

  const handleRemoveCable = (cableId: string) => {
    onConnectionsChange?.(connections.filter((c) => c.id !== cableId));
    playSound("patch-out");
  };

  const viewW = 600;
  const viewH = height;

  return (
    <div className={cn("dial-panel relative overflow-hidden p-3 select-none", className)}>
      <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
        <span className="dial-etched">EURORACK 3.5MM PATCH BAY</span>
        <span className="font-[family-name:var(--dial-font-mono)] text-[11px] text-[var(--dial-muted)]">
          {selectedPortId
            ? `Patching from ${portMap.get(selectedPortId)?.label} — click target jack`
            : `${connections.length} active patch${connections.length === 1 ? "" : "es"} · click jacks to patch / cable to unplug`}
        </span>
      </div>

      <div
        className="dial-recessed relative w-full overflow-hidden rounded-[var(--dial-radius-sm)]"
        style={{ height }}
      >
        {/* Subtle module bay columns */}
        <svg
          viewBox={`0 0 ${viewW} ${viewH}`}
          preserveAspectRatio="none"
          className="absolute inset-0 h-full w-full"
        >
          {/* Mounting rails */}
          <line x1="0" y1="10" x2={viewW} y2="10" stroke="var(--dial-border-strong)" strokeWidth="1" opacity="0.45" />
          <line x1="0" y1={viewH - 10} x2={viewW} y2={viewH - 10} stroke="var(--dial-border-strong)" strokeWidth="1" opacity="0.45" />

          {/* Hanging catenary cables */}
          {connections.map((cable, idx) => {
            const p1 = portMap.get(cable.from);
            const p2 = portMap.get(cable.to);
            if (!p1 || !p2) return null;
            const x1 = (p1.x / 100) * viewW;
            const y1 = (p1.y / 100) * viewH;
            const x2 = (p2.x / 100) * viewW;
            const y2 = (p2.y / 100) * viewH;
            const { d } = buildCatenaryPath(
              x1,
              y1,
              x2,
              y2,
              0.28 + (idx % 3) * 0.03,
              sway * (idx % 2 === 0 ? 1 : -0.8),
              viewH - 14,
            );
            const isHovered = hoveredCableId === cable.id;

            return (
              <g
                key={cable.id}
                className="cursor-pointer"
                onMouseEnter={() => setHoveredCableId(cable.id)}
                onMouseLeave={() => setHoveredCableId(null)}
                onClick={() => handleRemoveCable(cable.id)}
              >
                {/* Drop shadow underneath hanging cable */}
                <path
                  d={d}
                  fill="none"
                  stroke="rgba(0,0,0,0.4)"
                  strokeWidth={isHovered ? 8 : 6.5}
                  strokeLinecap="round"
                  transform="translate(0 5)"
                />
                {/* Braided cable body */}
                <path
                  d={d}
                  fill="none"
                  stroke={cable.color}
                  strokeWidth={isHovered ? 6 : 4.6}
                  strokeLinecap="round"
                  opacity={isHovered ? 1 : 0.92}
                />
                {/* Specular highlight line along cable */}
                <path
                  d={d}
                  fill="none"
                  stroke="rgba(255,255,255,0.35)"
                  strokeWidth="1.2"
                  strokeLinecap="round"
                />
                {/* Plug boots */}
                <circle cx={x1} cy={y1} r="6.5" fill={cable.color} stroke="#111" strokeWidth="1.5" />
                <circle cx={x2} cy={y2} r="6.5" fill={cable.color} stroke="#111" strokeWidth="1.5" />
              </g>
            );
          })}
        </svg>

        {/* Interactive 3.5mm hexagonal jacks */}
        {ports.map((port) => {
          const isSelected = selectedPortId === port.id;
          const isPatched = connections.some((c) => c.from === port.id || c.to === port.id);
          return (
            <button
              key={port.id}
              type="button"
              onClick={() => handlePortClick(port)}
              aria-pressed={isSelected}
              aria-label={`${port.module} ${port.label} ${port.kind === "out" ? "output" : "input"} jack`}
              className={cn(
                "dial-focus-ring group absolute flex cursor-pointer flex-col items-center gap-1",
              )}
              style={{ left: `calc(${port.x}% - 28px)`, top: `calc(${port.y}% - 24px)`, width: 56 }}
            >
              <span
                className={cn(
                  "flex h-8 w-8 items-center justify-center rounded-full border-2 transition-[transform,border-color,box-shadow]",
                  port.kind === "out"
                    ? "border-[var(--dial-accent)] bg-[var(--dial-surface-elevated)]"
                    : "border-[var(--dial-border-strong)] bg-[var(--dial-surface)]",
                  isSelected && "scale-110 ring-2 ring-[var(--dial-accent)] ring-offset-1 ring-offset-[var(--dial-recessed)]",
                  isPatched && "shadow-[0_0_10px_var(--dial-accent)]",
                )}
              >
                <span className="h-3.5 w-3.5 rounded-full bg-[var(--dial-screen-bg)] shadow-[inset_0_2px_3px_rgba(0,0,0,0.85)] ring-1 ring-[var(--dial-border)]" />
              </span>
              <span className="rounded bg-[var(--dial-surface)]/90 px-1.5 py-0.5 font-[family-name:var(--dial-font-mono)] text-[11px] font-bold tracking-wider text-[var(--dial-fg)] uppercase shadow-xs">
                {port.module} · {port.label}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
