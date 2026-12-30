/**
 * @registry
 * name="sparkline"
 * type="ui"
 * title="OscSparkline"
 * description="Zero-dependency miniature SVG waveform and telemetry sparkline with pointer/keyboard scrub and tabular-nums point readout."
 * dependencies="clsx,tailwind-merge"
 */

import * as React from "react";
import { cn } from "../lib/cn";

export type OscSparklineTone = "accent" | "success" | "warning" | "danger" | "info";

export interface OscSparklineProps extends React.HTMLAttributes<HTMLDivElement> {
  data: readonly number[];
  label?: string;
  unit?: string;
  tone?: OscSparklineTone;
  height?: number;
  /** Optional point timestamps or channel indices */
  labels?: readonly string[];
  showBaseline?: boolean;
  interactive?: boolean;
}

const TONE_COLOR: Record<OscSparklineTone, string> = {
  accent: "var(--dial-accent)",
  success: "var(--dial-success)",
  warning: "var(--dial-warning)",
  danger: "var(--dial-danger)",
  info: "var(--dial-info)",
};

export function OscSparkline({
  data,
  label,
  unit = "",
  tone = "accent",
  height = 48,
  labels,
  showBaseline = true,
  interactive = true,
  className,
  ...props
}: OscSparklineProps) {
  const safeData = data.length >= 2 ? data : [0, 0];
  const [activeIndex, setActiveIndex] = React.useState<number | null>(null);
  const svgRef = React.useRef<SVGSVGElement | null>(null);

  const width = 220;
  const padX = 4;
  const padY = 6;
  const minVal = Math.min(...safeData);
  const maxVal = Math.max(...safeData);
  const span = maxVal - minVal || 1;

  const points = safeData.map((val, i) => {
    const x = padX + (i / (safeData.length - 1)) * (width - padX * 2);
    const y = padY + (1 - (val - minVal) / span) * (height - padY * 2);
    return { x, y, val };
  });

  const linePath = points
    .map((pt, i) => `${i === 0 ? "M" : "L"}${pt.x.toFixed(1)},${pt.y.toFixed(1)}`)
    .join(" ");

  const areaPath = `${linePath} L${points[points.length - 1].x.toFixed(1)},${(height - padY).toFixed(1)} L${points[0].x.toFixed(1)},${(height - padY).toFixed(1)} Z`;

  const displayIdx = activeIndex ?? safeData.length - 1;
  const activePoint = points[displayIdx];
  const firstVal = safeData[0];
  const delta = activePoint.val - firstVal;
  const strokeColor = TONE_COLOR[tone];

  const handlePointer = (clientX: number) => {
    if (!interactive || !svgRef.current) return;
    const rect = svgRef.current.getBoundingClientRect();
    if (rect.width <= 0) return;
    const rel = Math.max(0, Math.min(1, (clientX - rect.left) / rect.width));
    const idx = Math.round(rel * (safeData.length - 1));
    setActiveIndex(idx);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (!interactive) return;
    const curr = activeIndex ?? safeData.length - 1;
    if (e.key === "ArrowRight") {
      e.preventDefault();
      setActiveIndex(Math.min(safeData.length - 1, curr + 1));
    } else if (e.key === "ArrowLeft") {
      e.preventDefault();
      setActiveIndex(Math.max(0, curr - 1));
    } else if (e.key === "Home") {
      e.preventDefault();
      setActiveIndex(0);
    } else if (e.key === "End") {
      e.preventDefault();
      setActiveIndex(safeData.length - 1);
    }
  };

  return (
    <div
      className={cn(
        "dial-recessed flex min-w-0 flex-col gap-1.5 p-2.5 select-none",
        className,
      )}
      {...props}
    >
      <div className="flex items-center justify-between gap-2">
        <span className="dial-etched truncate">
          {label ?? "SIGNAL"}
          {labels?.[displayIdx] ? ` · ${labels[displayIdx]}` : ""}
        </span>
        <div className="flex shrink-0 items-center gap-1.5 font-[family-name:var(--dial-font-mono)] text-xs font-bold">
          <span className="dial-tabular text-[var(--dial-fg)]">
            {activePoint.val.toFixed(1)}
            {unit ? ` ${unit}` : ""}
          </span>
          <span
            className={cn(
              "dial-tabular text-[11px] font-semibold",
              delta >= 0 ? "text-[var(--dial-success)]" : "text-[var(--dial-danger)]",
            )}
          >
            {delta >= 0 ? "+" : ""}
            {delta.toFixed(1)}
          </span>
        </div>
      </div>

      <div
        role={interactive ? "slider" : "img"}
        tabIndex={interactive ? 0 : undefined}
        aria-label={label ? `${label} sparkline` : "Waveform sparkline"}
        aria-valuemin={interactive ? 0 : undefined}
        aria-valuemax={interactive ? safeData.length - 1 : undefined}
        aria-valuenow={interactive ? displayIdx : undefined}
        aria-valuetext={`${activePoint.val.toFixed(1)}${unit ? ` ${unit}` : ""}`}
        onKeyDown={handleKeyDown}
        onPointerMove={(e) => handlePointer(e.clientX)}
        onPointerDown={(e) => handlePointer(e.clientX)}
        onPointerLeave={() => setActiveIndex(null)}
        className="dial-screen dial-focus-ring relative overflow-hidden px-1 py-1"
      >
        <svg
          ref={svgRef}
          viewBox={`0 0 ${width} ${height}`}
          preserveAspectRatio="none"
          className="block w-full"
          style={{ height }}
          aria-hidden="true"
        >
          {showBaseline && (
            <line
              x1={padX}
              y1={height / 2}
              x2={width - padX}
              y2={height / 2}
              stroke="var(--dial-border-strong)"
              strokeDasharray="3 3"
              strokeWidth="1"
              opacity="0.45"
            />
          )}
          <path d={areaPath} fill={strokeColor} opacity="0.14" />
          <path
            d={linePath}
            fill="none"
            stroke={strokeColor}
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          {activeIndex !== null && (
            <line
              x1={activePoint.x}
              y1={padY}
              x2={activePoint.x}
              y2={height - padY}
              stroke={strokeColor}
              strokeWidth="1"
              opacity="0.55"
            />
          )}
          <circle
            cx={activePoint.x}
            cy={activePoint.y}
            r={activeIndex !== null ? 3.5 : 2.5}
            fill={strokeColor}
          />
        </svg>
      </div>
    </div>
  );
}
