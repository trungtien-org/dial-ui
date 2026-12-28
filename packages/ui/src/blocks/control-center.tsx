/**
 * @registry
 * name="control-center"
 * type="block"
 * title="ControlCenter"
 * description="Teenage Engineering OP-1 / Field-inspired quick control deck combining wireless/audio/sync switches with calibrated luminance and output gain sliders."
 * dependencies="clsx,tailwind-merge"
 */

import * as React from "react";
import { BellIcon, LockIcon, SunIcon, VolumeIcon, WifiIcon } from "../icons/DialIcon";
import { cn } from "../lib/cn";
import { useDial } from "../provider/DialProvider";

export interface ControlCenterProps extends React.HTMLAttributes<HTMLDivElement> {
  title?: string;
}

export function ControlCenter({
  title = "FIELD CONTROL DECK",
  className,
  ...props
}: ControlCenterProps) {
  const { playSound } = useDial();
  const [wifi, setWifi] = React.useState(true);
  const [dnd, setDnd] = React.useState(false);
  const [lock, setLock] = React.useState(true);
  const [brightness, setBrightness] = React.useState(78);
  const [gain, setGain] = React.useState(64);

  const tiles = [
    { id: "wifi", label: "LINK 6E", active: wifi, toggle: () => setWifi((v) => !v), icon: WifiIcon },
    { id: "dnd", label: "QUIET BUS", active: dnd, toggle: () => setDnd((v) => !v), icon: BellIcon },
    { id: "lock", label: "CLOCK LOCK", active: lock, toggle: () => setLock((v) => !v), icon: LockIcon },
  ];

  return (
    <div className={cn("dial-panel flex flex-col gap-3.5 p-4", className)} {...props}>
      <div className="flex items-center justify-between">
        <span className="dial-etched">{title}</span>
        <span className="dial-screen dial-tabular px-2 py-0.5 text-[10px]">
          {brightness}% LUM · {gain}% OUT
        </span>
      </div>

      <div className="grid grid-cols-3 gap-2">
        {tiles.map((tile) => {
          const Icon = tile.icon;
          return (
            <button
              key={tile.id}
              type="button"
              aria-pressed={tile.active}
              onClick={() => {
                playSound(tile.active ? "toggle-off" : "toggle-on");
                tile.toggle();
              }}
              className={cn(
                "dial-tactile dial-focus-ring flex cursor-pointer flex-col items-start gap-2 rounded-[var(--dial-radius-sm)] border p-2.5 text-left transition",
                tile.active
                  ? "border-[var(--dial-accent)] bg-[var(--dial-accent)] text-[var(--dial-accent-fg)] shadow-[var(--dial-shadow)]"
                  : "border-[var(--dial-border)] bg-[var(--dial-recessed)] text-[var(--dial-fg)]",
              )}
            >
              <Icon size={16} />
              <span className="font-[family-name:var(--dial-font-mono)] text-[10px] font-bold tracking-wider">
                {tile.label}
              </span>
            </button>
          );
        })}
      </div>

      <div className="flex flex-col gap-2.5">
        <label className="flex items-center gap-3 text-xs">
          <SunIcon size={15} className="shrink-0 text-[var(--dial-accent-2)]" />
          <input
            type="range"
            min={10}
            max={100}
            value={brightness}
            onChange={(e) => setBrightness(Number(e.target.value))}
            aria-label="Display brightness"
            className="w-full accent-[var(--dial-accent)]"
          />
          <span className="dial-tabular w-9 text-right font-[family-name:var(--dial-font-mono)] text-[11px] font-semibold">
            {brightness}%
          </span>
        </label>

        <label className="flex items-center gap-3 text-xs">
          <VolumeIcon size={15} className="shrink-0 text-[var(--dial-accent)]" />
          <input
            type="range"
            min={0}
            max={100}
            value={gain}
            onChange={(e) => setGain(Number(e.target.value))}
            aria-label="Master output volume"
            className="w-full accent-[var(--dial-accent)]"
          />
          <span className="dial-tabular w-9 text-right font-[family-name:var(--dial-font-mono)] text-[11px] font-semibold">
            {gain}%
          </span>
        </label>
      </div>
    </div>
  );
}
