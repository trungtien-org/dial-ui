/**
 * @registry
 * name="vu-meter"
 * type="block"
 * title="VuMeter"
 * description="Dual-mode VU meter supporting analog moving-coil needle with spring-damper physics and segmented LED peak-hold bar."
 */

import * as React from "react";
import { cn } from "../lib/cn";
import { clamp, stepSpringNeedle } from "../lib/physics";
import { useDial } from "../provider/DialProvider";

export interface VuMeterProps {
  /** Signal level in [0..100] */
  value: number;
  /** Optional second channel for stereo LED mode */
  rightValue?: number;
  mode?: "analog" | "led";
  label?: string;
  unit?: string;
  className?: string;
}

const DB_MARKS = [
  { label: "-20", norm: 0.05 },
  { label: "-10", norm: 0.25 },
  { label: "-5", norm: 0.48 },
  { label: "0", norm: 0.72 },
  { label: "+3", norm: 0.94 },
];

export function VuMeter({
  value,
  rightValue,
  mode = "analog",
  label = "VU METER",
  unit = "dB",
  className,
}: VuMeterProps) {
  const { reducedMotion } = useDial();
  const targetNorm = clamp(value / 100, 0, 1);

  // Spring-damper animated needle position
  const [needleNorm, setNeedleNorm] = React.useState(targetNorm);
  const needleRef = React.useRef({ pos: targetNorm, vel: 0 });
  const targetRef = React.useRef(targetNorm);
  targetRef.current = targetNorm;

  // Peak hold for LED mode
  const [peakL, setPeakL] = React.useState(value);
  const [peakR, setPeakR] = React.useState(rightValue ?? value);

  React.useEffect(() => {
    setPeakL((prev) => Math.max(prev, value));
    const timer = window.setInterval(() => {
      setPeakL((prev) => Math.max(value, prev - 3));
    }, 180);
    return () => window.clearInterval(timer);
  }, [value]);

  React.useEffect(() => {
    const r = rightValue ?? value;
    setPeakR((prev) => Math.max(prev, r));
    const timer = window.setInterval(() => {
      setPeakR((prev) => Math.max(r, prev - 3));
    }, 180);
    return () => window.clearInterval(timer);
  }, [rightValue, value]);

  React.useEffect(() => {
    if (mode !== "analog") return;
    if (reducedMotion) {
      needleRef.current = { pos: targetRef.current, vel: 0 };
      setNeedleNorm(targetRef.current);
      return;
    }

    let rafId = 0;
    let last = performance.now();
    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      const next = stepSpringNeedle(
        needleRef.current.pos,
        needleRef.current.vel,
        targetRef.current,
        dt,
        210,
        19,
      );
      needleRef.current = { pos: next.position, vel: next.velocity };
      setNeedleNorm(next.position);
      if (
        Math.abs(next.position - targetRef.current) > 0.002 ||
        Math.abs(next.velocity) > 0.005
      ) {
        rafId = requestAnimationFrame(tick);
      }
    };
    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [mode, reducedMotion, value]);

  const formattedReadout =
    unit === "dB"
      ? value <= 0
        ? "-∞"
        : (value * 0.23 - 20).toFixed(1)
      : `${Math.round(value)}`;

  if (mode === "led") {
    const segments = 16;
    const clampedMain = clamp(value, 0, 100);
    const channels = rightValue !== undefined ? [
      { id: "L", val: clampedMain, peak: peakL },
      { id: "R", val: clamp(rightValue, 0, 100), peak: peakR },
    ] : [{ id: "M", val: clampedMain, peak: peakL }];

    return (
      <div
        role="meter"
        aria-label={label}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={Math.round(clampedMain)}
        aria-valuetext={`${formattedReadout} ${unit}`}
        className={cn("dial-panel flex flex-col gap-2 p-3", className)}
      >
        <div className="flex items-center justify-between gap-2">
          <span className="dial-etched">{label}</span>
          <span className="font-[family-name:var(--dial-font-mono)] text-[11px] font-semibold text-[var(--dial-fg)] dial-tabular">
            {formattedReadout} {unit}
          </span>
        </div>
        <div className="dial-screen flex flex-col gap-1.5 p-2.5">
          {channels.map((ch) => (
            <div key={ch.id} className="flex items-center gap-2">
              <span className="w-3 text-[11px] font-bold opacity-75">{ch.id}</span>
              <div className="grid flex-1 grid-cols-16 gap-1">
                {Array.from({ length: segments }).map((_, idx) => {
                  const segPct = ((idx + 1) / segments) * 100;
                  const isLit = ch.val >= segPct - 3;
                  const isPeak = Math.abs(ch.peak - segPct) < 100 / segments && ch.peak > 6;
                  const tone =
                    idx >= 13
                      ? "bg-[var(--dial-danger)] shadow-[0_0_8px_var(--dial-danger)]"
                      : idx >= 10
                        ? "bg-[var(--dial-warning)] shadow-[0_0_6px_var(--dial-warning)]"
                        : "bg-[var(--dial-success)] shadow-[0_0_6px_var(--dial-success)]";
                  return (
                    <span
                      key={idx}
                      className={cn(
                        "h-3.5 rounded-[2px] transition-opacity duration-75",
                        isLit || isPeak ? tone : "bg-[var(--dial-screen-fg)]/10",
                        !isLit && isPeak && "opacity-90",
                      )}
                    />
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  // Analog moving-coil VU meter
  const needleAngle = -48 + clamp(needleNorm, -0.02, 1.04) * 96;

  return (
    <div className={cn("dial-panel flex flex-col gap-2 p-3", className)}>
      <div className="flex items-center justify-between gap-2">
        <span className="dial-etched">{label}</span>
        <span className="font-[family-name:var(--dial-font-mono)] text-[11px] font-semibold text-[var(--dial-fg)] dial-tabular">
          {formattedReadout} {unit}
        </span>
      </div>

      <div className="dial-recessed relative overflow-hidden rounded-[var(--dial-radius-sm)] px-2 pt-2 pb-1">
        <svg viewBox="0 0 220 118" className="h-auto w-full" role="img" aria-label={`${label}: ${formattedReadout} ${unit}`}>
          {/* Backlit meter face */}
          <rect
            x="4"
            y="4"
            width="212"
            height="110"
            rx="5"
            fill="var(--dial-surface-elevated)"
            stroke="var(--dial-border-strong)"
            strokeWidth="1.2"
          />

          {/* Main scale arc */}
          <path
            d="M 38 92 A 84 84 0 0 1 154 37"
            fill="none"
            stroke="var(--dial-fg)"
            strokeWidth="2"
            strokeOpacity="0.7"
          />
          {/* Overdrive red zone (+0 to +3 dB) */}
          <path
            d="M 154 37 A 84 84 0 0 1 182 92"
            fill="none"
            stroke="var(--dial-danger)"
            strokeWidth="3.5"
          />

          {/* Scale ticks & labels */}
          {DB_MARKS.map((mark) => {
            const deg = -48 + mark.norm * 96;
            const rad = ((deg - 90) * Math.PI) / 180;
            const cx = 110;
            const cy = 112;
            const x1 = cx + 76 * Math.cos(rad);
            const y1 = cy + 76 * Math.sin(rad);
            const x2 = cx + 86 * Math.cos(rad);
            const y2 = cy + 86 * Math.sin(rad);
            const tx = cx + 64 * Math.cos(rad);
            const ty = cy + 64 * Math.sin(rad);
            const isRed = mark.norm >= 0.72;
            return (
              <g key={mark.label}>
                <line
                  x1={x1}
                  y1={y1}
                  x2={x2}
                  y2={y2}
                  stroke={isRed ? "var(--dial-danger)" : "var(--dial-fg)"}
                  strokeWidth="1.6"
                />
                <text
                  x={tx}
                  y={ty + 3}
                  textAnchor="middle"
                  fontSize="9"
                  fontFamily="var(--dial-font-mono)"
                  fontWeight="600"
                  fill={isRed ? "var(--dial-danger)" : "var(--dial-muted)"}
                >
                  {mark.label}
                </text>
              </g>
            );
          })}

          <text
            x="110"
            y="84"
            textAnchor="middle"
            fontSize="10"
            fontFamily="var(--dial-font-mono)"
            fontWeight="700"
            letterSpacing="0.14em"
            fill="var(--dial-muted)"
          >
            VU
          </text>

          {/* Moving-coil needle */}
          <g transform={`rotate(${needleAngle.toFixed(2)} 110 112)`}>
            <line
              x1="110"
              y1="112"
              x2="110"
              y2="24"
              stroke="var(--dial-accent)"
              strokeWidth="2.2"
              strokeLinecap="round"
            />
          </g>

          {/* Pivot cap */}
          <circle cx="110" cy="112" r="9" fill="var(--dial-fg)" />
          <circle cx="110" cy="112" r="3.5" fill="var(--dial-surface-elevated)" />
        </svg>
      </div>
    </div>
  );
}
