/**
 * @registry
 * name="toggle-guard-switch"
 * type="block"
 * title="ToggleGuardSwitch"
 * description="Avionics-inspired two-step safety toggle switch with flip-up hazard-striped guard cover, heavy bat-handle lever, illuminated armed LED, and procedural guard/relay acoustics."
 */

import * as React from "react";
import { cn } from "../lib/cn";
import { useDial } from "../provider/DialProvider";

export interface ToggleGuardSwitchProps {
  checked?: boolean;
  defaultChecked?: boolean;
  onCheckedChange?: (checked: boolean) => void;
  label?: string;
  guardLabel?: string;
  armedLabel?: string;
  safeLabel?: string;
  /** Tone of the safety cover */
  guardTone?: "danger" | "warning" | "accent";
  /** Automatically disarm when the safety guard cover is snapped shut */
  disarmOnClose?: boolean;
  disabled?: boolean;
  className?: string;
}

export function ToggleGuardSwitch({
  checked: controlledChecked,
  defaultChecked = false,
  onCheckedChange,
  label = "MASTER ARM",
  guardLabel = "LIFT",
  armedLabel = "ARMED",
  safeLabel = "SAFE",
  guardTone = "danger",
  disarmOnClose = true,
  disabled = false,
  className,
}: ToggleGuardSwitchProps) {
  const { playSound } = useDial();
  const [uncontrolledChecked, setUncontrolledChecked] = React.useState(defaultChecked);
  const [guardOpen, setGuardOpen] = React.useState(defaultChecked);

  const isArmed = controlledChecked ?? uncontrolledChecked;

  const setChecked = (next: boolean) => {
    if (controlledChecked === undefined) setUncontrolledChecked(next);
    onCheckedChange?.(next);
  };

  const handleToggleGuard = () => {
    if (disabled) return;
    const nextOpen = !guardOpen;
    setGuardOpen(nextOpen);
    playSound(nextOpen ? "guard-open" : "guard-close");
    if (!nextOpen && disarmOnClose && isArmed) {
      setChecked(false);
    }
  };

  const handleFlipSwitch = () => {
    if (disabled) return;
    if (!guardOpen) {
      // First click lifts guard if user directly clicks closed cover
      setGuardOpen(true);
      playSound("guard-open");
      return;
    }
    const next = !isArmed;
    playSound(next ? "toggle-on" : "toggle-off");
    setChecked(next);
  };

  const coverBg =
    guardTone === "warning"
      ? "bg-[var(--dial-warning)]"
      : guardTone === "accent"
        ? "bg-[var(--dial-accent)]"
        : "bg-[var(--dial-danger)]";

  return (
    <div
      className={cn(
        "dial-panel inline-flex flex-col items-center gap-2 px-3.5 py-3 select-none",
        disabled && "opacity-45 pointer-events-none",
        className,
      )}
    >
      {/* Top status LED & label */}
      <div className="flex items-center gap-1.5">
        <span
          aria-hidden="true"
          className={cn(
            "h-2 w-2 rounded-full transition-[transform,opacity,background-color,border-color,color,box-shadow]",
            isArmed
              ? "bg-[var(--dial-danger)] shadow-[0_0_10px_var(--dial-danger)]"
              : guardOpen
                ? "bg-[var(--dial-warning)] shadow-[0_0_8px_var(--dial-warning)]"
                : "bg-[var(--dial-border-strong)] opacity-60",
          )}
        />
        <span className="dial-etched text-[11px]">{label}</span>
      </div>

      {/* Physical switch well + flip-up safety guard */}
      <div className="relative flex h-24 w-16 flex-col items-center justify-center">
        {/* Guard open hinge lip at top */}
        <button
          type="button"
          onClick={handleToggleGuard}
          aria-expanded={guardOpen}
          aria-label={`${label} safety guard ${guardOpen ? "open" : "closed"}`}
          className={cn(
            "dial-focus-ring z-20 flex h-5 w-14 cursor-pointer items-center justify-center rounded-t-[4px] border border-black/30 text-[11px] font-bold tracking-widest text-white uppercase shadow-sm transition-[transform,opacity,background-color,border-color,color,box-shadow]",
            coverBg,
            guardOpen ? "translate-y-0 opacity-95" : "translate-y-1 opacity-100",
          )}
          style={{
            backgroundImage:
              "repeating-linear-gradient(-45deg, rgba(0,0,0,0.22) 0px, rgba(0,0,0,0.22) 4px, transparent 4px, transparent 8px)",
          }}
        >
          {guardOpen ? "CLOSE" : guardLabel}
        </button>

        {/* Recessed switch housing */}
        <div className="dial-recessed relative flex h-18 w-14 items-center justify-center overflow-hidden rounded-b-[4px]">
          {/* Underlying metallic bat-handle switch */}
          <button
            type="button"
            role="switch"
            aria-checked={isArmed}
            aria-label={`${label}: ${isArmed ? armedLabel : safeLabel}`}
            onClick={handleFlipSwitch}
            className="dial-focus-ring relative flex h-full w-full cursor-pointer flex-col items-center justify-center"
          >
            {/* Hex mounting nut */}
            <span
              aria-hidden="true"
              className="h-7 w-7 rounded-full border-2 border-[var(--dial-border-strong)] bg-[var(--dial-surface-elevated)] shadow-[inset_0_2px_4px_rgba(0,0,0,0.3)]"
            />
            {/* Metallic bat toggle lever */}
            <span
              aria-hidden="true"
              className={cn(
                "absolute left-1/2 h-9 w-3 -translate-x-1/2 rounded-full border border-black/30 shadow-[0_3px_6px_rgba(0,0,0,0.45)] transition-transform duration-150",
                isArmed ? "-translate-y-2.5" : "translate-y-2.5",
              )}
              style={{
                background:
                  "linear-gradient(90deg, #9ca3af 0%, #f3f4f6 42%, #6b7280 100%)",
              }}
            />
          </button>

          {/* Translucent safety guard shield when closed */}
          {!guardOpen && (
            <button
              type="button"
              onClick={handleToggleGuard}
              aria-label={`Lift safety guard for ${label}`}
              className={cn(
                "absolute inset-0 z-10 flex cursor-pointer flex-col items-center justify-center border-t border-white/25 text-[11px] font-bold tracking-widest text-white uppercase shadow-[inset_0_2px_6px_rgba(255,255,255,0.25)] transition-opacity",
                coverBg,
                "opacity-90 hover:opacity-95",
              )}
              style={{
                backgroundImage:
                  "linear-gradient(180deg, rgba(255,255,255,0.18) 0%, rgba(0,0,0,0.22) 100%)",
              }}
            >
              <span className="rounded bg-black/35 px-1.5 py-0.5 font-[family-name:var(--dial-font-mono)] text-[11px]">
                GUARD
              </span>
            </button>
          )}
        </div>
      </div>

      {/* Bottom status legend */}
      <span
        className={cn(
          "font-[family-name:var(--dial-font-mono)] text-[11px] font-bold tracking-widest uppercase",
          isArmed ? "text-[var(--dial-danger)]" : "text-[var(--dial-muted)]",
        )}
      >
        {isArmed ? armedLabel : safeLabel}
      </span>
    </div>
  );
}
