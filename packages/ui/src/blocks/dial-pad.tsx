/**
 * @registry
 * name="dial-pad"
 * type="block"
 * title="DialPad"
 * description="Dieter Rams ET66-inspired color-coded convex precision numeric & frequency entry keypad."
 */

import { cn } from "../lib/cn";
import { useDial } from "../provider/DialProvider";

export interface DialPadProps {
  value: string;
  onChange: (value: string) => void;
  onSubmit?: (value: string) => void;
  unit?: string;
  label?: string;
  className?: string;
}

const KEYS = [
  { key: "7", tone: "num" },
  { key: "8", tone: "num" },
  { key: "9", tone: "num" },
  { key: "CLR", tone: "warn" },
  { key: "4", tone: "num" },
  { key: "5", tone: "num" },
  { key: "6", tone: "num" },
  { key: "DEL", tone: "muted" },
  { key: "1", tone: "num" },
  { key: "2", tone: "num" },
  { key: "3", tone: "num" },
  { key: "SET", tone: "accent" },
  { key: "0", tone: "num" },
  { key: ".", tone: "num" },
  { key: "00", tone: "num" },
  { key: "±", tone: "muted" },
] as const;

export function DialPad({
  value,
  onChange,
  onSubmit,
  unit = "Hz",
  label = "ET-66 PRECISION ENTRY",
  className,
}: DialPadProps) {
  const { playSound } = useDial();

  const handlePress = (key: string) => {
    playSound("detent", key === "SET" ? 0.9 : 0.55);
    if (key === "CLR") {
      onChange("0");
      return;
    }
    if (key === "DEL") {
      const sliced = value.slice(0, -1);
      onChange(sliced === "" || sliced === "-" ? "0" : sliced);
      return;
    }
    if (key === "±") {
      if (value.startsWith("-")) onChange(value.slice(1));
      else if (value !== "0") onChange(`-${value}`);
      return;
    }
    if (key === "SET") {
      onSubmit?.(value);
      return;
    }
    if (key === "." && value.includes(".")) return;
    if (value === "0" && key !== ".") {
      onChange(key === "00" ? "0" : key);
      return;
    }
    if (value.length >= 9) return;
    onChange(`${value}${key}`);
  };

  return (
    <div className={cn("dial-panel flex flex-col gap-3 p-4", className)}>
      <div className="flex items-center justify-between gap-2">
        <span className="dial-etched">{label}</span>
        <span className="dial-etched">{unit}</span>
      </div>

      <div className="dial-screen flex items-baseline justify-between px-3.5 py-2.5">
        <span className="text-[11px] uppercase opacity-60">ENTRY</span>
        <span className="text-xl font-bold tracking-wider dial-tabular">
          {value}
          <span className="ml-1.5 text-xs font-normal opacity-65">{unit}</span>
        </span>
      </div>

      <div className="grid grid-cols-4 gap-2">
        {KEYS.map((item) => {
          const styleClass =
            item.tone === "accent"
              ? "bg-[var(--dial-accent)] text-[var(--dial-accent-fg)] border-[var(--dial-accent)]"
              : item.tone === "warn"
                ? "bg-[var(--dial-accent-2)] text-[var(--dial-fg)] border-[var(--dial-accent-2)]"
                : item.tone === "muted"
                  ? "bg-[var(--dial-recessed)] text-[var(--dial-fg)] border-[var(--dial-border-strong)]"
                  : "bg-[var(--dial-surface-elevated)] text-[var(--dial-fg)] border-[var(--dial-border-strong)]";

          return (
            <button
              key={item.key}
              type="button"
              onClick={() => handlePress(item.key)}
              className={cn(
                "dial-tactile dial-focus-ring flex h-10 cursor-pointer items-center justify-center rounded-full border font-[family-name:var(--dial-font-mono)] text-xs font-bold shadow-[inset_0_1px_0_rgba(255,255,255,0.35),var(--dial-shadow)]",
                styleClass,
              )}
            >
              {item.key}
            </button>
          );
        })}
      </div>
    </div>
  );
}
