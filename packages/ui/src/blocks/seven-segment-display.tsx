/**
 * @registry
 * name="seven-segment-display"
 * type="block"
 * title="SevenSegmentDisplay"
 * description="Precision geometric vector 7-segment LED/LCD digital readout with glowing active segments and subtle ghosted unlit segments."
 */

import { cn } from "../lib/cn";

export interface SevenSegmentDisplayProps {
  value: string | number;
  digits?: number;
  label?: string;
  unit?: string;
  color?: "theme" | "phosphor" | "amber" | "red" | "cyan";
  size?: "sm" | "md" | "lg";
  className?: string;
}

// Segment map: [a(top), b(tr), c(br), d(bottom), e(bl), f(tl), g(middle)]
const CHAR_SEGMENTS: Record<string, [number, number, number, number, number, number, number]> = {
  "0": [1, 1, 1, 1, 1, 1, 0],
  "1": [0, 1, 1, 0, 0, 0, 0],
  "2": [1, 1, 0, 1, 1, 0, 1],
  "3": [1, 1, 1, 1, 0, 0, 1],
  "4": [0, 1, 1, 0, 0, 1, 1],
  "5": [1, 0, 1, 1, 0, 1, 1],
  "6": [1, 0, 1, 1, 1, 1, 1],
  "7": [1, 1, 1, 0, 0, 0, 0],
  "8": [1, 1, 1, 1, 1, 1, 1],
  "9": [1, 1, 1, 1, 0, 1, 1],
  "-": [0, 0, 0, 0, 0, 0, 1],
  " ": [0, 0, 0, 0, 0, 0, 0],
  A: [1, 1, 1, 0, 1, 1, 1],
  C: [1, 0, 0, 1, 1, 1, 0],
  E: [1, 0, 0, 1, 1, 1, 1],
  F: [1, 0, 0, 0, 1, 1, 1],
  H: [0, 1, 1, 0, 1, 1, 1],
  L: [0, 0, 0, 1, 1, 1, 0],
  P: [1, 1, 0, 0, 1, 1, 1],
  U: [0, 1, 1, 1, 1, 1, 0],
};

const SEGMENT_POLYGONS = [
  "5,2 21,2 18,5 8,5", // a
  "22,3 24,5 22,19 19,17 20,6", // b
  "21,21 23,23 21,37 18,34 19,23", // c
  "5,38 19,38 16,35 7,35", // d
  "3,23 6,21 5,34 2,37 1,25", // e
  "4,5 7,7 6,17 3,19 2,17", // f
  "6,19 19,19 20,20.5 18,22 6,22 4.5,20.5", // g
];

function SegmentDigit({
  char,
  dot,
  activeColor,
  height,
}: {
  char: string;
  dot: boolean;
  activeColor: string;
  height: number;
}) {
  const segs = CHAR_SEGMENTS[char.toUpperCase()] ?? CHAR_SEGMENTS[" "];
  const width = Math.round(height * 0.65);

  return (
    <svg width={width} height={height} viewBox="0 0 28 40" aria-hidden="true" className="shrink-0">
      {SEGMENT_POLYGONS.map((points, idx) => {
        const on = segs[idx] === 1;
        return (
          <polygon
            key={idx}
            points={points}
            fill={on ? activeColor : activeColor}
            fillOpacity={on ? 1 : 0.11}
            style={
              on
                ? { filter: `drop-shadow(0 0 3px ${activeColor})` }
                : undefined
            }
          />
        );
      })}
      <circle
        cx="25.5"
        cy="36.5"
        r="2"
        fill={activeColor}
        fillOpacity={dot ? 1 : 0.1}
        style={dot ? { filter: `drop-shadow(0 0 3px ${activeColor})` } : undefined}
      />
    </svg>
  );
}

export function SevenSegmentDisplay({
  value,
  digits,
  label,
  unit,
  color = "theme",
  size = "md",
  className,
}: SevenSegmentDisplayProps) {
  const raw = String(value);
  const tokens: Array<{ type: "digit"; char: string; dot: boolean } | { type: "colon" }> = [];

  for (let i = 0; i < raw.length; i++) {
    const ch = raw[i];
    if (ch === ":") {
      tokens.push({ type: "colon" });
      continue;
    }
    if (ch === "." && tokens.length > 0) {
      const prev = tokens[tokens.length - 1];
      if (prev.type === "digit") {
        prev.dot = true;
        continue;
      }
    }
    tokens.push({ type: "digit", char: ch, dot: false });
  }

  if (digits) {
    const digitCount = tokens.filter((t) => t.type === "digit").length;
    for (let p = digitCount; p < digits; p++) {
      tokens.unshift({ type: "digit", char: " ", dot: false });
    }
  }

  const activeColor =
    color === "phosphor"
      ? "#39ff88"
      : color === "amber"
        ? "#ffb020"
        : color === "red"
          ? "#ff4545"
          : color === "cyan"
            ? "#22d3ee"
            : "var(--dial-screen-accent)";

  const height = size === "sm" ? 26 : size === "lg" ? 46 : 36;

  return (
    <div className={cn("inline-flex flex-col gap-1.5", className)}>
      {label && <span className="dial-etched">{label}</span>}
      <div
        role="status"
        aria-label={label ? `${label}: ${raw}${unit ? ` ${unit}` : ""}` : raw}
        className="dial-screen inline-flex items-end gap-1.5 px-3 py-2"
      >
        <div className="flex items-center gap-0.5">
          {tokens.map((tok, idx) =>
            tok.type === "colon" ? (
              <div
                key={idx}
                aria-hidden="true"
                className="flex flex-col justify-center gap-2 px-0.5"
                style={{ height }}
              >
                <span
                  className="h-1.5 w-1.5 rounded-full"
                  style={{
                    backgroundColor: activeColor,
                    boxShadow: `0 0 6px ${activeColor}`,
                  }}
                />
                <span
                  className="h-1.5 w-1.5 rounded-full"
                  style={{
                    backgroundColor: activeColor,
                    boxShadow: `0 0 6px ${activeColor}`,
                  }}
                />
              </div>
            ) : (
              <SegmentDigit
                key={idx}
                char={tok.char}
                dot={tok.dot}
                activeColor={activeColor}
                height={height}
              />
            ),
          )}
        </div>
        {unit && (
          <span className="pb-0.5 font-[family-name:var(--dial-font-mono)] text-[11px] font-semibold uppercase tracking-wider opacity-75">
            {unit}
          </span>
        )}
      </div>
    </div>
  );
}
