/**
 * @registry
 * name="theme-console"
 * type="block"
 * title="ThemeConsole"
 * description="Drop-in tactile hardware switcher bar for all 5 eras (Rams, Field, Eurorack, Avionics, Oscilloscope), Light/Dark mode, and Web Audio sound toggle. Adapts cleanly on narrow mobile viewports so every era and active selection remains visible."
 */

import * as React from "react";
import { MoonIcon, MuteIcon, SunIcon, VolumeIcon } from "../icons/DialIcon";
import { cn } from "../lib/cn";
import { DIAL_THEMES, DIAL_THEME_META, type DialTheme } from "../lib/types";
import { useDial } from "../provider/DialProvider";

export interface ThemeConsoleProps extends React.HTMLAttributes<HTMLDivElement> {
  compact?: boolean;
}

const ERA_SWATCH: Record<DialTheme, string> = {
  rams: "#c73c0e",
  field: "#2e86ff",
  eurorack: "#f59e0b",
  avionics: "#18e07a",
  oscilloscope: "#39ff88",
};

const SHORT_ERA_LABEL: Record<DialTheme, string> = {
  rams: "Rams",
  field: "Field",
  eurorack: "Euro",
  avionics: "Avio",
  oscilloscope: "Scope",
};

export function ThemeConsole({ compact = false, className, ...props }: ThemeConsoleProps) {
  const { theme, setTheme, mode, toggleMode, sound, setSound, playSound } = useDial();

  return (
    <div
      className={cn(
        "inline-flex max-w-full flex-nowrap items-center justify-between gap-1 rounded-[var(--dial-radius-sm)] border border-[var(--dial-border)] bg-[var(--dial-recessed)]/55 p-0.5 sm:gap-1.5 sm:p-1",
        className,
      )}
      {...props}
    >
      <div
        role="group"
        aria-label="Hardware theme selector"
        className={cn(
          "flex min-w-0 max-w-full flex-nowrap items-center gap-0.5 overflow-x-auto",
          compact && "flex-1 sm:flex-initial",
        )}
      >
        {DIAL_THEMES.map((id) => {
          const active = theme === id;
          const fullName = DIAL_THEME_META[id].name;
          return (
            <button
              key={id}
              type="button"
              onClick={() => {
                playSound("detent", (DIAL_THEMES.indexOf(id) + 1) / DIAL_THEMES.length);
                setTheme(id);
              }}
              aria-pressed={active}
              aria-label={fullName}
              className={cn(
                "dial-focus-ring inline-flex shrink-0 cursor-pointer items-center justify-center gap-1.5 rounded-[var(--dial-recessed-inner-radius)] font-[family-name:var(--dial-font-mono)] text-[11px] font-semibold tracking-[0.02em] transition-colors",
                compact ? "h-7 flex-1 px-2 sm:flex-initial sm:px-2.5" : "px-2.5 py-1.5",
                active
                  ? "bg-[var(--dial-surface-elevated)] text-[var(--dial-fg)] ring-1 ring-[var(--dial-border-strong)]"
                  : "bg-transparent text-[var(--dial-muted)] hover:text-[var(--dial-fg)]",
              )}
            >
              <span
                aria-hidden="true"
                className={cn(
                  "h-1.5 w-1.5 shrink-0 rounded-full",
                  compact && "hidden sm:inline-block",
                )}
                style={{
                  backgroundColor: ERA_SWATCH[id],
                  opacity: active ? 1 : 0.65,
                }}
              />
              {compact ? (
                <>
                  <span className="sm:hidden">{SHORT_ERA_LABEL[id]}</span>
                  <span className="hidden sm:inline">{fullName}</span>
                </>
              ) : (
                <span>{fullName}</span>
              )}
            </button>
          );
        })}
      </div>

      <div className="flex shrink-0 items-center gap-1 border-l border-[var(--dial-border)] pl-1">
        <button
          type="button"
          onClick={() => {
            playSound(mode === "light" ? "toggle-on" : "toggle-off");
            toggleMode();
          }}
          aria-label={`Switch to ${mode === "light" ? "dark" : "light"} mode`}
          className={cn(
            "dial-focus-ring inline-flex cursor-pointer items-center gap-1.5 rounded-[var(--dial-recessed-inner-radius)] border border-transparent bg-transparent font-[family-name:var(--dial-font-mono)] text-[11px] font-semibold uppercase text-[var(--dial-fg)] transition-colors hover:bg-[var(--dial-surface-elevated)]",
            compact ? "h-7 w-7 justify-center p-0 sm:h-7 sm:w-7" : "h-8 px-2",
          )}
        >
          {mode === "light" ? <SunIcon size={14} /> : <MoonIcon size={14} />}
          {!compact && <span>{mode}</span>}
        </button>

        <button
          type="button"
          onClick={() => {
            const next = !sound;
            setSound(next);
            if (next) playSound("click");
          }}
          aria-pressed={sound}
          aria-label={sound ? "Mute UI click SFX" : "Enable UI click SFX"}
          title={sound ? "UI click SFX: ON (separate from synth audio)" : "UI click SFX: OFF (separate from synth audio)"}
          className={cn(
            "dial-focus-ring inline-flex cursor-pointer items-center gap-1.5 rounded-[var(--dial-recessed-inner-radius)] border font-[family-name:var(--dial-font-mono)] text-[11px] font-semibold uppercase transition-colors",
            compact ? "h-7 w-7 justify-center p-0 sm:h-7 sm:w-7" : "h-8 px-2",
            sound
              ? "border-[var(--dial-accent)]/60 bg-[var(--dial-surface-elevated)] text-[var(--dial-accent)]"
              : "border-transparent bg-transparent text-[var(--dial-muted)] hover:bg-[var(--dial-surface-elevated)] hover:text-[var(--dial-fg)]",
          )}
        >
          {sound ? <VolumeIcon size={14} /> : <MuteIcon size={14} />}
          {!compact && <span>{sound ? "SFX" : "MUTE"}</span>}
        </button>
      </div>
    </div>
  );
}
