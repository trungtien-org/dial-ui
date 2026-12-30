/**
 * @registry
 * name="channel-strip"
 * type="block"
 * title="ChannelStrip"
 * description="Studio mixing console channel strip combining input gain trim, pan encoder, illuminated Mute/Solo/Rec switches, vertical unity-detent fader, and segmented LED peak meter."
 */

import * as React from "react";
import { cn } from "../lib/cn";
import { clamp } from "../lib/physics";
import { useDial } from "../provider/DialProvider";
import { DetentFader } from "./detent-fader";
import { RotaryKnob } from "./rotary-knob";

export interface ChannelStripProps {
  /** Channel scribble name (e.g. "DRUMS", "SYNTH 1") */
  name: string;
  /** Channel slot index badge (e.g. "01") */
  channelNumber?: string;
  /** Fader level in [0..100] (75 = 0 dB unity) */
  level?: number;
  defaultLevel?: number;
  onLevelChange?: (level: number) => void;
  /** Pan in [-50..50] (0 = Center) */
  pan?: number;
  defaultPan?: number;
  onPanChange?: (pan: number) => void;
  /** Input trim in [-12..+24] dB */
  gainDb?: number;
  defaultGainDb?: number;
  onGainChange?: (gainDb: number) => void;
  /** Mute state */
  muted?: boolean;
  defaultMuted?: boolean;
  onMutedChange?: (muted: boolean) => void;
  /** Solo state */
  solo?: boolean;
  defaultSolo?: boolean;
  onSoloChange?: (solo: boolean) => void;
  /** Record-arm state */
  armed?: boolean;
  defaultArmed?: boolean;
  onArmedChange?: (armed: boolean) => void;
  /** Live meter level [0..100]; defaults to derived level when unmuted */
  meterLevel?: number;
  /** Accent channel color */
  color?: "accent" | "accent-2" | "accent-3" | "accent-4";
  /** Disable all strip controls */
  disabled?: boolean;
  className?: string;
}

const SEGMENTS = 12;

export function ChannelStrip({
  name,
  channelNumber = "01",
  level: controlledLevel,
  defaultLevel = 75,
  onLevelChange,
  pan: controlledPan,
  defaultPan = 0,
  onPanChange,
  gainDb: controlledGain,
  defaultGainDb = 0,
  onGainChange,
  muted: controlledMuted,
  defaultMuted = false,
  onMutedChange,
  solo: controlledSolo,
  defaultSolo = false,
  onSoloChange,
  armed: controlledArmed,
  defaultArmed = false,
  onArmedChange,
  meterLevel,
  color = "accent",
  disabled = false,
  className,
}: ChannelStripProps) {
  const { playSound } = useDial();

  const [uLevel, setULevel] = React.useState(defaultLevel);
  const [uPan, setUPan] = React.useState(defaultPan);
  const [uGain, setUGain] = React.useState(defaultGainDb);
  const [uMuted, setUMuted] = React.useState(defaultMuted);
  const [uSolo, setUSolo] = React.useState(defaultSolo);
  const [uArmed, setUArmed] = React.useState(defaultArmed);

  const level = clamp(controlledLevel ?? uLevel, 0, 100);
  const pan = clamp(controlledPan ?? uPan, -50, 50);
  const gainDb = clamp(controlledGain ?? uGain, -12, 24);
  const muted = controlledMuted ?? uMuted;
  const solo = controlledSolo ?? uSolo;
  const armed = controlledArmed ?? uArmed;

  const activeMeter = muted
    ? 0
    : clamp(
        meterLevel ?? Math.round(level * 0.85 + Math.max(0, gainDb) * 0.6),
        0,
        100,
      );
  const litSegments = Math.round((activeMeter / 100) * SEGMENTS);

  const dbReadout =
    level === 0 ? "-∞" : `${((level - 75) * 0.4).toFixed(1)}`;

  const handleLevel = (next: number) => {
    if (controlledLevel === undefined) setULevel(next);
    onLevelChange?.(next);
  };
  const handlePan = (next: number) => {
    if (controlledPan === undefined) setUPan(next);
    onPanChange?.(next);
  };
  const handleGain = (next: number) => {
    if (controlledGain === undefined) setUGain(next);
    onGainChange?.(next);
  };

  const toggleMute = () => {
    if (disabled) return;
    playSound(muted ? "toggle-off" : "toggle-on");
    const next = !muted;
    if (controlledMuted === undefined) setUMuted(next);
    onMutedChange?.(next);
  };

  const toggleSolo = () => {
    if (disabled) return;
    playSound(solo ? "toggle-off" : "toggle-on");
    const next = !solo;
    if (controlledSolo === undefined) setUSolo(next);
    onSoloChange?.(next);
  };

  const toggleArm = () => {
    if (disabled) return;
    playSound(armed ? "toggle-off" : "toggle-on");
    const next = !armed;
    if (controlledArmed === undefined) setUArmed(next);
    onArmedChange?.(next);
  };

  return (
    <div
      role="region"
      aria-label={`Channel ${channelNumber} ${name}`}
      className={cn(
        "dial-panel flex min-w-[132px] flex-col items-center gap-3 p-3",
        disabled && "opacity-55",
        className,
      )}
    >
      {/* Scribble Strip Header */}
      <div className="flex w-full items-center justify-between gap-1.5 border-b border-[var(--dial-border)] pb-2">
        <span className="font-[family-name:var(--dial-font-mono)] text-[11px] font-bold text-[var(--dial-muted)]">
          CH {channelNumber}
        </span>
        <span className="truncate font-[family-name:var(--dial-font-mono)] text-xs font-bold tracking-wider text-[var(--dial-fg)] uppercase">
          {name}
        </span>
      </div>

      {/* Trim & Pan Encoders */}
      <div className="flex w-full items-center justify-around gap-2">
        <RotaryKnob
          size="sm"
          label="TRIM"
          value={gainDb}
          min={-12}
          max={24}
          step={1}
          color={color}
          disabled={disabled}
          formatValue={(v) => `${v > 0 ? "+" : ""}${v}dB`}
          onValueChange={handleGain}
        />
        <RotaryKnob
          size="sm"
          label="PAN"
          value={pan}
          min={-50}
          max={50}
          step={5}
          detents={11}
          color="accent-2"
          disabled={disabled}
          formatValue={(v) => (v === 0 ? "C" : v < 0 ? `L${Math.abs(v)}` : `R${v}`)}
          onValueChange={handlePan}
        />
      </div>

      {/* Illuminated Mute / Solo / Rec Switches */}
      <div className="grid w-full grid-cols-3 gap-1">
        <button
          type="button"
          disabled={disabled}
          aria-pressed={muted}
          aria-label={`Mute ${name}`}
          onClick={toggleMute}
          className={cn(
            "dial-btn dial-tactile dial-focus-ring h-7 cursor-pointer border font-[family-name:var(--dial-font-mono)] text-[11px] font-bold uppercase transition-colors",
            muted
              ? "border-[var(--dial-danger)] bg-[var(--dial-danger)] text-[var(--dial-danger-fg)]"
              : "border-[var(--dial-border-strong)] bg-[var(--dial-recessed)] text-[var(--dial-fg)]",
          )}
        >
          M
        </button>
        <button
          type="button"
          disabled={disabled}
          aria-pressed={solo}
          aria-label={`Solo ${name}`}
          onClick={toggleSolo}
          className={cn(
            "dial-btn dial-tactile dial-focus-ring h-7 cursor-pointer border font-[family-name:var(--dial-font-mono)] text-[11px] font-bold uppercase transition-colors",
            solo
              ? "border-[var(--dial-warning)] bg-[var(--dial-warning)] text-[var(--dial-warning-fg)]"
              : "border-[var(--dial-border-strong)] bg-[var(--dial-recessed)] text-[var(--dial-fg)]",
          )}
        >
          S
        </button>
        <button
          type="button"
          disabled={disabled}
          aria-pressed={armed}
          aria-label={`Record arm ${name}`}
          onClick={toggleArm}
          className={cn(
            "dial-btn dial-tactile dial-focus-ring h-7 cursor-pointer border font-[family-name:var(--dial-font-mono)] text-[11px] font-bold uppercase transition-colors",
            armed
              ? "border-[var(--dial-accent)] bg-[var(--dial-accent)] text-[var(--dial-accent-fg)]"
              : "border-[var(--dial-border-strong)] bg-[var(--dial-recessed)] text-[var(--dial-fg)]",
          )}
        >
          R
        </button>
      </div>

      {/* Vertical Fader + Segmented Peak LED Column */}
      <div className="flex w-full items-center justify-center gap-3 pt-0.5">
        <DetentFader
          value={level}
          min={0}
          max={100}
          step={1}
          detentValue={75}
          height={132}
          color={color}
          disabled={disabled}
          aria-label={`${name} level fader`}
          onValueChange={handleLevel}
        />

        {/* Vertical 12-Segment Peak Meter */}
        <div
          role="meter"
          aria-label={`${name} output level`}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={activeMeter}
          className="dial-recessed flex h-[132px] w-4 flex-col-reverse justify-between p-1"
        >
          {Array.from({ length: SEGMENTS }).map((_, idx) => {
            const on = idx < litSegments;
            const segColor =
              idx >= SEGMENTS - 2
                ? "var(--dial-danger)"
                : idx >= SEGMENTS - 4
                  ? "var(--dial-warning)"
                  : "var(--dial-success)";
            return (
              <span
                key={idx}
                className="block h-1.5 w-full rounded-[1px] transition-opacity"
                style={{
                  backgroundColor: on ? segColor : "var(--dial-border)",
                  opacity: on ? 1 : 0.3,
                }}
              />
            );
          })}
        </div>
      </div>

      {/* Calibrated dB Readout */}
      <div className="dial-recessed flex w-full items-center justify-between px-2 py-1 font-[family-name:var(--dial-font-mono)] text-[11px]">
        <span className="text-[var(--dial-muted)]">OUT</span>
        <span className="dial-tabular font-bold text-[var(--dial-fg)]">{dbReadout} dB</span>
      </div>
    </div>
  );
}
