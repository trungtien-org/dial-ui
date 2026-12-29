/**
 * @registry
 * name="palette-picker"
 * type="block"
 * title="PalettePicker"
 * description="Industrial hardware chassis finish & anodization swatch selector with live material inspection and hex token copy."
 * dependencies="clsx,tailwind-merge"
 */

import * as React from "react";
import { CheckIcon } from "../icons/DialIcon";
import { cn } from "../lib/cn";
import { useDial } from "../provider/DialProvider";

export interface HardwareFinish {
  id: string;
  name: string;
  code: string;
  chassis: string;
  accent: string;
  screen: string;
}

export interface PalettePickerProps extends React.HTMLAttributes<HTMLDivElement> {
  finishes?: HardwareFinish[];
  onSelectFinish?: (finish: HardwareFinish) => void;
}

const DEFAULT_FINISHES: HardwareFinish[] = [
  { id: "braun", name: "Braun Ivory", code: "RAL-1013", chassis: "#ece8e0", accent: "#d9461a", screen: "#171816" },
  { id: "field", name: "Bead-Blasted Al", code: "TE-OP1", chassis: "#e5e8ec", accent: "#ef4d14", screen: "#0c0e12" },
  { id: "eurorack", name: "Anodized Slate", code: "3U-HP84", chassis: "#1b1e24", accent: "#e03e2d", screen: "#0c1117" },
  { id: "nvis", name: "Cockpit NVIS", code: "MIL-STD", chassis: "#0e141c", accent: "#0fb981", screen: "#06100d" },
  { id: "p31", name: "Phosphor CRT", code: "TEK-P31", chassis: "#07110c", accent: "#22e58c", screen: "#020805" },
];

export function PalettePicker({
  finishes = DEFAULT_FINISHES,
  onSelectFinish,
  className,
  ...props
}: PalettePickerProps) {
  const { playSound } = useDial();
  const [selectedId, setSelectedId] = React.useState(finishes[0]?.id ?? "");
  const active = finishes.find((f) => f.id === selectedId) ?? finishes[0];

  return (
    <div className={cn("dial-panel flex flex-col gap-3 p-4", className)} {...props}>
      <div className="flex items-center justify-between gap-2">
        <span className="dial-etched">CHASSIS FINISH MATRIX</span>
        {active && (
          <span className="dial-screen px-2 py-0.5 text-[11px]">
            {active.code} · {active.accent}
          </span>
        )}
      </div>

      <div className="grid grid-cols-2 gap-2 sm:grid-cols-5">
        {finishes.map((f) => {
          const isSelected = f.id === active?.id;
          return (
            <button
              key={f.id}
              type="button"
              onClick={() => {
                playSound("detent", 0.65);
                setSelectedId(f.id);
                onSelectFinish?.(f);
              }}
              className={cn(
                "dial-tactile dial-focus-ring flex cursor-pointer flex-col gap-1.5 rounded-[var(--dial-radius-sm)] border p-2 text-left transition",
                isSelected
                  ? "border-[var(--dial-accent)] bg-[var(--dial-surface-elevated)] ring-1 ring-[var(--dial-accent)]"
                  : "border-[var(--dial-border)] bg-[var(--dial-recessed)]",
              )}
            >
              <div className="flex h-8 w-full overflow-hidden rounded-[3px] border border-black/20">
                <span className="flex-1" style={{ backgroundColor: f.chassis }} />
                <span className="w-4" style={{ backgroundColor: f.accent }} />
                <span className="w-3" style={{ backgroundColor: f.screen }} />
              </div>
              <div className="flex items-center justify-between gap-1">
                <span className="truncate text-[11px] font-semibold text-[var(--dial-fg)]">
                  {f.name}
                </span>
                {isSelected && <CheckIcon size={11} className="shrink-0 text-[var(--dial-accent)]" />}
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
