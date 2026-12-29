/**
 * @registry
 * name="weather-instrument"
 * type="block"
 * title="WeatherInstrument"
 * description="Precision meteorological barometer, thermometer, and wind-vane hardware station with selectable field locations."
 * dependencies="clsx,tailwind-merge"
 */

import * as React from "react";
import { CloudIcon, CompassIcon, ThermometerIcon, WindIcon } from "../icons/DialIcon";
import { cn } from "../lib/cn";
import { useDial } from "../provider/DialProvider";

export interface WeatherStation {
  id: string;
  city: string;
  tempC: number;
  pressureHpa: number;
  windKt: number;
  headingDeg: number;
  condition: string;
}

export interface WeatherInstrumentProps extends React.HTMLAttributes<HTMLDivElement> {
  stations?: WeatherStation[];
}

const DEFAULT_STATIONS: WeatherStation[] = [
  { id: "sgn", city: "HO CHI MINH", tempC: 31.4, pressureHpa: 1009, windKt: 9, headingDeg: 140, condition: "SCATTERED CLOUDS" },
  { id: "han", city: "HA NOI", tempC: 24.8, pressureHpa: 1016, windKt: 12, headingDeg: 55, condition: "CLEAR VISIBILITY" },
  { id: "tyo", city: "TOKYO", tempC: 17.2, pressureHpa: 1022, windKt: 15, headingDeg: 280, condition: "CRISP BREEZE" },
];

export function WeatherInstrument({
  stations = DEFAULT_STATIONS,
  className,
  ...props
}: WeatherInstrumentProps) {
  const { playSound } = useDial();
  const [idx, setIdx] = React.useState(0);
  const st = stations[idx] ?? stations[0];

  return (
    <div className={cn("dial-panel flex flex-col gap-3 p-4", className)} {...props}>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="dial-etched">METEO STATION · BARO-04</span>
        <div className="dial-recessed inline-flex p-0.5">
          {stations.map((s, i) => (
            <button
              key={s.id}
              type="button"
              onClick={() => {
                playSound("detent", i / Math.max(1, stations.length - 1));
                setIdx(i);
              }}
              className={cn(
                "cursor-pointer rounded-[var(--dial-radius-sm)] px-2 py-0.5 font-[family-name:var(--dial-font-mono)] text-[11px] font-bold uppercase",
                i === idx
                  ? "bg-[var(--dial-accent)] text-[var(--dial-accent-fg)]"
                  : "text-[var(--dial-muted)]",
              )}
            >
              {s.id}
            </button>
          ))}
        </div>
      </div>

      {st && (
        <>
          <div className="dial-screen flex items-center justify-between gap-4 px-4 py-3">
            <div>
              <div className="text-[11px] tracking-[0.12em] opacity-70">{st.city}</div>
              <div className="dial-tabular text-3xl font-bold text-[var(--dial-screen-accent)]">
                {st.tempC.toFixed(1)}°C
              </div>
              <div className="mt-0.5 flex items-center gap-1.5 text-[11px] opacity-80">
                <CloudIcon size={12} /> {st.condition}
              </div>
            </div>

            {/* SVG Wind Compass */}
            <svg viewBox="0 0 64 64" className="h-14 w-14 shrink-0">
              <circle cx="32" cy="32" r="28" fill="none" stroke="currentColor" strokeOpacity="0.25" strokeWidth="1.5" />
              <line x1="32" y1="6" x2="32" y2="12" stroke="currentColor" strokeWidth="1.5" />
              <g transform={`rotate(${st.headingDeg} 32 32)`}>
                <polygon points="32,12 36,34 32,30 28,34" fill="var(--dial-screen-accent)" />
              </g>
              <circle cx="32" cy="32" r="2.5" fill="currentColor" />
            </svg>
          </div>

          <div className="grid grid-cols-3 gap-2 text-xs">
            <div className="dial-recessed flex flex-col gap-0.5 p-2">
              <span className="dial-etched flex items-center gap-1 text-[11px]">
                <ThermometerIcon size={10} /> BARO
              </span>
              <span className="dial-tabular font-[family-name:var(--dial-font-mono)] font-bold">
                {st.pressureHpa} hPa
              </span>
            </div>
            <div className="dial-recessed flex flex-col gap-0.5 p-2">
              <span className="dial-etched flex items-center gap-1 text-[11px]">
                <WindIcon size={10} /> WIND
              </span>
              <span className="dial-tabular font-[family-name:var(--dial-font-mono)] font-bold">
                {st.windKt} kt
              </span>
            </div>
            <div className="dial-recessed flex flex-col gap-0.5 p-2">
              <span className="dial-etched flex items-center gap-1 text-[11px]">
                <CompassIcon size={10} /> HDG
              </span>
              <span className="dial-tabular font-[family-name:var(--dial-font-mono)] font-bold">
                {String(st.headingDeg).padStart(3, "0")}°
              </span>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
