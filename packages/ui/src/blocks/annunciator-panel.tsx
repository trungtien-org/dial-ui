/**
 * @registry
 * name="annunciator-panel"
 * type="block"
 * title="AnnunciatorPanel"
 * description="Avionics cockpit backlit warning, caution, and nominal status annunciator matrix with Lamp Test button."
 */

import * as React from "react";
import { cn } from "../lib/cn";
import { useDial } from "../provider/DialProvider";

export interface AnnunciatorItem {
  id: string;
  label: string;
  state: "off" | "nominal" | "caution" | "warning" | "info";
}

export interface AnnunciatorPanelProps {
  title?: string;
  items: AnnunciatorItem[];
  onItemClick?: (id: string) => void;
  className?: string;
}

export function AnnunciatorPanel({
  title = "MASTER ANNUNCIATOR",
  items,
  onItemClick,
  className,
}: AnnunciatorPanelProps) {
  const { playSound } = useDial();
  const [lampTest, setLampTest] = React.useState(false);

  const toneClass = (state: AnnunciatorItem["state"]) => {
    if (lampTest) {
      return "border-[var(--dial-warning)] bg-[var(--dial-warning)]/25 text-[var(--dial-warning)] shadow-[inset_0_0_12px_var(--dial-warning)]";
    }
    switch (state) {
      case "nominal":
        return "border-[var(--dial-success)] bg-[var(--dial-success)]/16 text-[var(--dial-success)] shadow-[inset_0_0_10px_rgba(24,216,137,0.18)]";
      case "caution":
        return "border-[var(--dial-warning)] bg-[var(--dial-warning)]/18 text-[var(--dial-warning)] shadow-[inset_0_0_10px_rgba(245,158,11,0.22)]";
      case "warning":
        return "border-[var(--dial-danger)] bg-[var(--dial-danger)]/22 text-[var(--dial-danger)] shadow-[inset_0_0_12px_rgba(239,68,68,0.3)]";
      case "info":
        return "border-[var(--dial-info)] bg-[var(--dial-info)]/18 text-[var(--dial-info)]";
      case "off":
      default:
        return "border-[var(--dial-border)] bg-[var(--dial-recessed)]/80 text-[var(--dial-muted)]/60";
    }
  };

  return (
    <div className={cn("dial-panel flex flex-col gap-3 p-3.5", className)}>
      <div className="flex items-center justify-between gap-2">
        <span className="dial-etched">{title}</span>
        <button
          type="button"
          onPointerDown={() => {
            playSound("click");
            setLampTest(true);
          }}
          onPointerUp={() => setLampTest(false)}
          onPointerLeave={() => setLampTest(false)}
          onKeyDown={(e) => {
            if (e.key === " " || e.key === "Enter") setLampTest(true);
          }}
          onKeyUp={() => setLampTest(false)}
          className="dial-tactile dial-focus-ring cursor-pointer rounded-[var(--dial-radius-sm)] border border-[var(--dial-border-strong)] bg-[var(--dial-surface-elevated)] px-2.5 py-1 font-[family-name:var(--dial-font-mono)] text-[11px] font-bold tracking-widest text-[var(--dial-fg)] uppercase"
        >
          LAMP TEST
        </button>
      </div>

      <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
        {items.map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => {
              playSound("click");
              onItemClick?.(item.id);
            }}
            className={cn(
              "dial-focus-ring flex min-h-11 cursor-pointer items-center justify-center rounded-[var(--dial-radius-sm)] border px-2.5 py-2 text-center font-[family-name:var(--dial-font-mono)] text-[11px] font-bold tracking-[0.09em] uppercase transition-[transform,opacity,background-color,border-color,color,box-shadow]",
              toneClass(item.state),
            )}
          >
            {item.label}
          </button>
        ))}
      </div>
    </div>
  );
}
