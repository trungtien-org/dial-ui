/**
 * @registry
 * name="patch-cable-board"
 * type="block"
 * title="PatchCableBoard"
 * description="Interactive Eurorack 3.5mm modular patch bay with catenary-curve gravity cables, live pointer drag-to-patch preview, animated CV signal pulses, machined hex-nut bushings, click-to-patch, and Web Audio jack insertion acoustics."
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

function sampleCubicBezier(
  t: number,
  x1: number,
  y1: number,
  cx1: number,
  cy1: number,
  cx2: number,
  cy2: number,
  x2: number,
  y2: number,
) {
  const mt = 1 - t;
  const mt2 = mt * mt;
  const t2 = t * t;
  return {
    x: mt2 * mt * x1 + 3 * mt2 * t * cx1 + 3 * mt * t2 * cx2 + t2 * t * x2,
    y: mt2 * mt * y1 + 3 * mt2 * t * cy1 + 3 * mt * t2 * cy2 + t2 * t * y2,
  };
}

function parseCubicControlPoints(d: string, x1: number, y1: number, x2: number, y2: number) {
  const match = d.match(/C\s*([-\d.]+)\s+([-\d.]+),\s*([-\d.]+)\s+([-\d.]+)/);
  if (!match) {
    return { cx1: (x1 + x2) / 2, cy1: Math.max(y1, y2) + 30, cx2: (x1 + x2) / 2, cy2: Math.max(y1, y2) + 30 };
  }
  return {
    cx1: Number.parseFloat(match[1]),
    cy1: Number.parseFloat(match[2]),
    cx2: Number.parseFloat(match[3]),
    cy2: Number.parseFloat(match[4]),
  };
}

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
  const [phase, setPhase] = React.useState(0);
  const [dragState, setDragState] = React.useState<{
    fromId: string;
    x: number;
    y: number;
    moved: boolean;
  } | null>(null);
  const bayRef = React.useRef<HTMLDivElement | null>(null);

  const viewW = 600;
  const viewH = height;

  // Subtle organic sway + CV pulse phase when active
  React.useEffect(() => {
    if (!active || reducedMotion) return;
    let rafId = 0;
    const loop = (t: number) => {
      setPhase(t);
      rafId = requestAnimationFrame(loop);
    };
    rafId = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(rafId);
  }, [active, reducedMotion]);

  const sway = active && !reducedMotion ? Math.sin(phase / 1200) * 3.5 : 0;

  const portMap = React.useMemo(() => {
    const map = new Map<string, PatchPort>();
    for (const p of ports) map.set(p.id, p);
    return map;
  }, [ports]);

  const connectOrToggle = React.useCallback(
    (first: PatchPort, second: PatchPort) => {
      if (first.id === second.id || first.kind === second.kind) return false;
      const fromId = first.kind === "out" ? first.id : second.id;
      const toId = first.kind === "in" ? first.id : second.id;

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
      return true;
    },
    [connections, onConnectionsChange, playSound],
  );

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

    if (first.kind === port.kind) {
      setSelectedPortId(port.id);
      playSound("click");
      return;
    }

    connectOrToggle(first, port);
    setSelectedPortId(null);
  };

  const toViewCoords = (clientX: number, clientY: number) => {
    const el = bayRef.current;
    if (!el) return { x: 0, y: 0 };
    const rect = el.getBoundingClientRect();
    return {
      x: ((clientX - rect.left) / Math.max(1, rect.width)) * viewW,
      y: ((clientY - rect.top) / Math.max(1, rect.height)) * viewH,
    };
  };

  const handlePortPointerDown = (e: React.PointerEvent<HTMLButtonElement>, port: PatchPort) => {
    if (e.button !== 0) return;
    const pt = toViewCoords(e.clientX, e.clientY);
    setDragState({ fromId: port.id, x: pt.x, y: pt.y, moved: false });
  };

  const handleBayPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragState) return;
    const pt = toViewCoords(e.clientX, e.clientY);
    const origin = portMap.get(dragState.fromId);
    if (!origin) return;
    const ox = (origin.x / 100) * viewW;
    const oy = (origin.y / 100) * viewH;
    const moved = dragState.moved || Math.hypot(pt.x - ox, pt.y - oy) > 14;
    setDragState({ ...dragState, x: pt.x, y: pt.y, moved });
  };

  const handleBayPointerUp = () => {
    if (!dragState) return;
    if (dragState.moved) {
      const origin = portMap.get(dragState.fromId);
      if (origin) {
        let closest: PatchPort | null = null;
        let minDist = 42;
        for (const candidate of ports) {
          if (candidate.id === origin.id || candidate.kind === origin.kind) continue;
          const cx = (candidate.x / 100) * viewW;
          const cy = (candidate.y / 100) * viewH;
          const dist = Math.hypot(dragState.x - cx, dragState.y - cy);
          if (dist < minDist) {
            minDist = dist;
            closest = candidate;
          }
        }
        if (closest) {
          connectOrToggle(origin, closest);
          setSelectedPortId(null);
        }
      }
    }
    setDragState(null);
  };

  const handleRemoveCable = (cableId: string) => {
    onConnectionsChange?.(connections.filter((c) => c.id !== cableId));
    playSound("patch-out");
  };

  const dragPreview = React.useMemo(() => {
    if (!dragState || !dragState.moved) return null;
    const origin = portMap.get(dragState.fromId);
    if (!origin) return null;
    const x1 = (origin.x / 100) * viewW;
    const y1 = (origin.y / 100) * viewH;
    return {
      x1,
      y1,
      x2: dragState.x,
      y2: dragState.y,
      color: CABLE_COLORS[connections.length % CABLE_COLORS.length],
      cat: buildCatenaryPath(x1, y1, dragState.x, dragState.y, 0.24, 0, viewH - 12),
    };
  }, [connections.length, dragState, portMap, viewH, viewW]);

  return (
    <div className={cn("dial-panel relative overflow-hidden p-3 select-none", className)}>
      <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
        <span className="dial-etched">EURORACK 3.5MM PATCH BAY</span>
        <span className="font-[family-name:var(--dial-font-mono)] text-[11px] text-[var(--dial-muted)]">
          {dragState?.moved
            ? `Dragging cable from ${portMap.get(dragState.fromId)?.label} — release on target jack`
            : selectedPortId
              ? `Patching from ${portMap.get(selectedPortId)?.label} — click target jack`
              : `${connections.length} active patch${connections.length === 1 ? "" : "es"} · drag or click jacks / click cable to unplug`}
        </span>
      </div>

      <div
        ref={bayRef}
        onPointerMove={handleBayPointerMove}
        onPointerUp={handleBayPointerUp}
        onPointerLeave={handleBayPointerUp}
        className="dial-recessed relative w-full overflow-hidden rounded-[var(--dial-radius-sm)] touch-none"
        style={{ height }}
      >
        {/* Hanging catenary cables & live CV pulses */}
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
            const sagRatio = 0.28 + (idx % 3) * 0.03;
            const cableSway = sway * (idx % 2 === 0 ? 1 : -0.8);
            const { d } = buildCatenaryPath(
              x1,
              y1,
              x2,
              y2,
              sagRatio,
              cableSway,
              viewH - 14,
            );
            const { cx1, cy1, cx2, cy2 } = parseCubicControlPoints(d, x1, y1, x2, y2);
            const isHovered = hoveredCableId === cable.id;

            // Animated CV signal pulse traveling from output to input
            const pulseT = ((phase * 0.00055 + idx * 0.27) % 1 + 1) % 1;
            const pulsePt =
              active && !reducedMotion
                ? sampleCubicBezier(pulseT, x1, y1, cx1, cy1, cx2, cy2, x2, y2)
                : null;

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
                  strokeWidth={isHovered ? 8 : 6}
                  strokeLinecap="round"
                  transform="translate(0 5)"
                />
                {/* Braided cable body */}
                <path
                  d={d}
                  fill="none"
                  stroke={cable.color}
                  strokeWidth={isHovered ? 6 : 5}
                  strokeLinecap="round"
                  opacity={isHovered ? 1 : 0.92}
                />
                {/* Specular highlight line along cable */}
                <path
                  d={d}
                  fill="none"
                  stroke="rgba(255,255,255,0.35)"
                  strokeWidth="1"
                  strokeLinecap="round"
                />
                {/* Animated CV signal pulse */}
                {pulsePt && (
                  <>
                    <circle cx={pulsePt.x} cy={pulsePt.y} r="5" fill={cable.color} opacity="0.35" />
                    <circle cx={pulsePt.x} cy={pulsePt.y} r="2" fill="#ffffff" opacity="0.92" />
                  </>
                )}
                {/* Plug boots */}
                <circle cx={x1} cy={y1} r="7" fill={cable.color} stroke="#111111" strokeWidth="1" />
                <circle cx={x2} cy={y2} r="7" fill={cable.color} stroke="#111111" strokeWidth="1" />
              </g>
            );
          })}

          {/* Live pointer drag-to-patch preview cable */}
          {dragPreview && (
            <g className="pointer-events-none">
              <path
                d={dragPreview.cat.d}
                fill="none"
                stroke={dragPreview.color}
                strokeWidth="4"
                strokeDasharray="6 4"
                strokeLinecap="round"
                opacity="0.85"
              />
              <circle cx={dragPreview.x1} cy={dragPreview.y1} r="6" fill={dragPreview.color} />
              <circle cx={dragPreview.x2} cy={dragPreview.y2} r="5" fill={dragPreview.color} opacity="0.8" />
            </g>
          )}
        </svg>

        {/* Interactive 3.5mm machined hexagonal bushing jacks */}
        {ports.map((port) => {
          const isSelected = selectedPortId === port.id || dragState?.fromId === port.id;
          const isPatched = connections.some((c) => c.from === port.id || c.to === port.id);
          return (
            <button
              key={port.id}
              type="button"
              onPointerDown={(e) => handlePortPointerDown(e, port)}
              onClick={() => handlePortClick(port)}
              aria-pressed={isSelected}
              aria-label={`${port.module} ${port.label} ${port.kind === "out" ? "output" : "input"} jack`}
              className="dial-focus-ring group absolute flex cursor-pointer flex-col items-center gap-1"
              style={{ left: `calc(${port.x}% - 28px)`, top: `calc(${port.y}% - 24px)`, width: 56 }}
            >
              <span
                className={cn(
                  "relative flex h-8 w-8 items-center justify-center rounded-full border-2 shadow-[0_2px_5px_rgba(0,0,0,0.35),inset_0_1px_1px_rgba(255,255,255,0.4)] transition-[transform,border-color,box-shadow]",
                  port.kind === "out"
                    ? "border-[var(--dial-accent)] bg-[var(--dial-surface-elevated)]"
                    : "border-[var(--dial-border-strong)] bg-[var(--dial-surface)]",
                  isSelected &&
                    "scale-110 ring-2 ring-[var(--dial-accent)] ring-offset-1 ring-offset-[var(--dial-recessed)]",
                  isPatched && "shadow-[0_0_10px_var(--dial-accent)]",
                )}
              >
                {/* Machined threaded chrome collar */}
                <span className="flex h-5 w-5 items-center justify-center rounded-full border border-[var(--dial-border-strong)]/80 bg-[var(--dial-recessed)] shadow-[inset_0_1px_2px_rgba(0,0,0,0.45)]">
                  <span className="h-3 w-3 rounded-full bg-[var(--dial-screen-bg)] shadow-[inset_0_2px_3px_rgba(0,0,0,0.9)]" />
                </span>
              </span>
              <span className="rounded bg-[var(--dial-surface)]/92 px-1.5 py-0.5 font-[family-name:var(--dial-font-mono)] text-[11px] font-bold tracking-wider text-[var(--dial-fg)] uppercase shadow-xs">
                {port.module} · {port.label}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
