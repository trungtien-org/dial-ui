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
        "dial-panel inline-flex max-w-full flex-wrap items-center justify-between gap-1.5 p-1 sm:flex-nowrap",
        className,
      )}
      {...props}
    >
      <div
        role="group"
        aria-label="Hardware theme selector"
        className="dial-recessed flex max-w-full flex-wrap items-center gap-0.5 p-0.5 sm:flex-nowrap"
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
                "dial-btn dial-focus-ring inline-flex shrink-0 cursor-pointer items-center gap-1 font-[family-name:var(--dial-font-mono)] text-[11px] font-semibold uppercase tracking-[0.04em] transition-colors",
                compact ? "px-1.5 py-1 sm:px-2" : "px-2.5 py-1.5",
                active
                  ? "bg-[var(--dial-accent)] text-[var(--dial-accent-fg)] shadow-[var(--dial-shadow)]"
                  : "border-transparent bg-transparent text-[var(--dial-muted)] hover:text-[var(--dial-fg)]",
              )}
              data-variant={active ? "primary" : "ghost"}
            >
              <span
                aria-hidden="true"
                className="h-1.5 w-1.5 shrink-0 rounded-full"
                style={{
                  backgroundColor: active ? "currentColor" : ERA_SWATCH[id],
                  boxShadow: active ? "0 0 6px currentColor" : "none",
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

      <div className="flex shrink-0 items-center gap-1">
        <button
          type="button"
          onClick={() => {
            playSound(mode === "light" ? "toggle-on" : "toggle-off");
            toggleMode();
          }}
          aria-label={`Switch to ${mode === "light" ? "dark" : "light"} mode`}
          data-variant="secondary"
          className="dial-btn dial-tactile dial-focus-ring inline-flex h-8 cursor-pointer items-center gap-1.5 border border-[var(--dial-border-strong)] bg-[var(--dial-surface-elevated)] px-2 font-[family-name:var(--dial-font-mono)] text-[11px] font-semibold uppercase text-[var(--dial-fg)]"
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
          aria-label={sound ? "Mute tactile audio" : "Enable tactile audio"}
          data-variant={sound ? "secondary" : "recessed"}
          className={cn(
            "dial-btn dial-tactile dial-focus-ring inline-flex h-8 cursor-pointer items-center gap-1.5 border px-2 font-[family-name:var(--dial-font-mono)] text-[11px] font-semibold uppercase",
            sound
              ? "border-[var(--dial-accent)] bg-[var(--dial-surface-elevated)] text-[var(--dial-accent)]"
              : "border-[var(--dial-border)] bg-[var(--dial-recessed)] text-[var(--dial-muted)]",
          )}
        >
          {sound ? <VolumeIcon size={14} /> : <MuteIcon size={14} />}
          {!compact && <span>{sound ? "SFX" : "MUTE"}</span>}
        </button>
      </div>
    </div>
  );
}
