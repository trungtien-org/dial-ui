/**
 * @registry
 * name="hardware-chart"
 * type="block"
 * title="HardwareChart"
 * description="Calibrated oscilloscope-grade SVG bar, line, and area telemetry chart with technical graticule, mode switch, and interactive crosshair."
 * dependencies="clsx,tailwind-merge"
 */

import * as React from "react";
import { cn } from "../lib/cn";
import { useDial } from "../provider/DialProvider";

export interface ChartPoint {
  label: string;
  value: number;
}

export interface HardwareChartProps extends React.HTMLAttributes<HTMLDivElement> {
  data?: ChartPoint[];
  defaultMode?: "area" | "line" | "bar";
  unit?: string;
  title?: string;
}

const DEFAULT_DATA: ChartPoint[] = [
  { label: "00h", value: 42 },
  { label: "03h", value: 58 },
  { label: "06h", value: 51 },
  { label: "09h", value: 74 },
  { label: "12h", value: 89 },
  { label: "15h", value: 81 },
  { label: "18h", value: 94 },
  { label: "21h", value: 68 },
];

export function HardwareChart({
  data = DEFAULT_DATA,
  defaultMode = "area",
  unit = "dB",
  title = "CALIBRATED SIGNAL RESPONSE",
  className,
  ...props
}: HardwareChartProps) {
  const { playSound } = useDial();
  const [mode, setMode] = React.useState<"area" | "line" | "bar">(defaultMode);
  const [hoverIdx, setHoverIdx] = React.useState<number>(data.length - 1);

  const maxVal = Math.max(100, ...data.map((d) => d.value));
  const w = 320;
  const h = 132;
  const padX = 16;
  const padY = 14;
  const innerW = w - padX * 2;
  const innerH = h - padY * 2;

  const coords = data.map((d, i) => ({
    x: padX + (i / Math.max(1, data.length - 1)) * innerW,
    y: padY + innerH - (d.value / maxVal) * innerH,
    ...d,
  }));

  const linePath = coords.map((p, i) => `${i === 0 ? "M" : "L"} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join(" ");
  const areaPath = `${linePath} L ${coords[coords.length - 1]?.x ?? padX} ${padY + innerH} L ${padX} ${padY + innerH} Z`;
  const active = coords[hoverIdx] ?? coords[0];

  return (
    <div className={cn("dial-panel flex flex-col gap-3 p-4", className)} {...props}>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <span className="dial-etched">{title}</span>
          {active && (
            <div className="dial-tabular font-[family-name:var(--dial-font-mono)] text-sm font-bold text-[var(--dial-fg)]">
              {active.label} → {active.value} {unit}
            </div>
          )}
        </div>
        <div className="dial-recessed inline-flex p-0.5">
          {(["area", "line", "bar"] as const).map((m) => (
            <button
              key={m}
              type="button"
              onClick={() => {
                playSound("detent", 0.5);
                setMode(m);
              }}
              className={cn(
                "cursor-pointer rounded-[var(--dial-radius-sm)] px-2 py-1 font-[family-name:var(--dial-font-mono)] text-[11px] font-semibold uppercase",
                mode === m
                  ? "bg-[var(--dial-accent)] text-[var(--dial-accent-fg)]"
                  : "text-[var(--dial-muted)] hover:text-[var(--dial-fg)]",
              )}
            >
              {m}
            </button>
          ))}
        </div>
      </div>

      <div className="dial-screen relative overflow-hidden p-2">
        <svg viewBox={`0 0 ${w} ${h}`} className="h-36 w-full">
          {/* Technical graticule */}
          {[0.25, 0.5, 0.75].map((g) => (
            <line
              key={g}
              x1={padX}
              x2={w - padX}
              y1={padY + innerH * g}
              y2={padY + innerH * g}
              stroke="currentColor"
              strokeOpacity="0.14"
              strokeDasharray="3 3"
            />
          ))}

          {mode === "bar" ? (
            coords.map((p, i) => {
              const barW = Math.max(10, innerW / data.length - 10);
              const barH = padY + innerH - p.y;
              return (
                <rect
                  key={p.label}
                  x={p.x - barW / 2}
                  y={p.y}
                  width={barW}
                  height={Math.max(2, barH)}
                  rx={2}
                  fill="var(--dial-screen-accent)"
                  fillOpacity={i === hoverIdx ? 1 : 0.65}
                  onMouseEnter={() => setHoverIdx(i)}
                  className="cursor-pointer transition-opacity"
                />
              );
            })
          ) : (
            <>
              {mode === "area" && (
                <path d={areaPath} fill="var(--dial-screen-accent)" fillOpacity="0.18" />
              )}
              <path
                d={linePath}
                fill="none"
                stroke="var(--dial-screen-accent)"
                strokeWidth="2.2"
                strokeLinejoin="round"
                strokeLinecap="round"
              />
              {coords.map((p, i) => (
                <circle
                  key={p.label}
                  cx={p.x}
                  cy={p.y}
                  r={i === hoverIdx ? 4.5 : 3}
                  fill={i === hoverIdx ? "#ffffff" : "var(--dial-screen-accent)"}
                  stroke="var(--dial-screen-bg)"
                  strokeWidth="1.5"
                  onMouseEnter={() => setHoverIdx(i)}
                  className="cursor-pointer"
                />
              ))}
            </>
          )}
        </svg>

        <div className="mt-1 flex justify-between px-2 font-[family-name:var(--dial-font-mono)] text-[11px] opacity-70">
          {data.map((d, i) => (
            <button
              key={d.label}
              type="button"
              onClick={() => setHoverIdx(i)}
              className={cn(
                "cursor-pointer",
                i === hoverIdx && "font-bold text-[var(--dial-screen-accent)] opacity-100",
              )}
            >
              {d.label}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
