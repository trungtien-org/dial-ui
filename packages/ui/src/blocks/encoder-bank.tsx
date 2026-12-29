/**
 * @registry
 * name="encoder-bank"
 * type="block"
 * title="EncoderBank"
 * description="Teenage Engineering Field-inspired 4-encoder color-coded control strip paired with a flush deep OLED live parameter readout."
 * registryDependencies="rotary-knob"
 */

import { cn } from "../lib/cn";
import { RotaryKnob } from "./rotary-knob";

export interface EncoderParam {
  id: string;
  label: string;
  value: number;
  min: number;
  max: number;
  step?: number;
  unit?: string;
  color: "accent" | "accent-2" | "accent-3" | "accent-4";
}

export interface EncoderBankProps {
  title?: string;
  subtitle?: string;
  params: EncoderParam[];
  onParamChange: (id: string, value: number) => void;
  className?: string;
}

const COLOR_VAR: Record<EncoderParam["color"], string> = {
  accent: "var(--dial-accent)",
  "accent-2": "var(--dial-accent-2)",
  "accent-3": "var(--dial-accent-3)",
  "accent-4": "var(--dial-accent-4)",
};

export function EncoderBank({
  title = "FIELD ENCODER BANK",
  subtitle = "OLED LINKED",
  params,
  onParamChange,
  className,
}: EncoderBankProps) {
  return (
    <div className={cn("dial-panel flex flex-col gap-4 p-4", className)}>
      {/* Flush OLED Strip */}
      <div className="dial-screen flex flex-col gap-3 p-3.5">
        <div className="flex items-center justify-between gap-2 text-[11px] tracking-widest uppercase opacity-75">
          <span>{title}</span>
          <span>{subtitle}</span>
        </div>

        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {params.map((p) => {
            const pct = Math.max(
              0,
              Math.min(100, ((p.value - p.min) / Math.max(0.0001, p.max - p.min)) * 100),
            );
            const c = COLOR_VAR[p.color];
            return (
              <div key={p.id} className="flex flex-col gap-1">
                <div className="flex items-center justify-between gap-1 text-[11px]">
                  <span className="truncate font-semibold uppercase" style={{ color: c }}>
                    {p.label}
                  </span>
                  <span className="font-bold dial-tabular">
                    {Number.isInteger(p.step ?? 1) ? Math.round(p.value) : p.value.toFixed(2)}
                    {p.unit ?? ""}
                  </span>
                </div>
                <div className="h-1.5 w-full overflow-hidden rounded-full bg-[var(--dial-screen-fg)]/12">
                  <div
                    className="h-full rounded-full transition-[width] duration-100"
                    style={{ width: `${pct}%`, backgroundColor: c }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Physical 4-Color Encoders */}
      <div className="grid grid-cols-2 place-items-center gap-4 sm:grid-cols-4">
        {params.map((p) => (
          <RotaryKnob
            key={p.id}
            label={p.label}
            value={p.value}
            min={p.min}
            max={p.max}
            step={p.step ?? 1}
            unit={p.unit}
            color={p.color}
            size="md"
            onValueChange={(next) => onParamChange(p.id, next)}
          />
        ))}
      </div>
    </div>
  );
}
