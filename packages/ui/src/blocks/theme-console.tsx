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
        "inline-flex max-w-full flex-nowrap items-center justify-between gap-1 rounded-[var(--dial-radius)] border border-[var(--dial-border)] bg-[var(--dial-surface-elevated)]/70 p-0.5 sm:gap-1.5 sm:p-1",
        className,
      )}
      {...props}
    >
      <div
        role="group"
        aria-label="Hardware theme selector"
        className={cn(
          "dial-recessed flex min-w-0 max-w-full flex-nowrap items-center gap-0.5 overflow-x-auto p-0.5",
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
                "dial-btn dial-focus-ring inline-flex shrink-0 cursor-pointer items-center justify-center gap-1 rounded-[var(--dial-recessed-inner-radius)] font-[family-name:var(--dial-font-mono)] text-[11px] font-semibold uppercase tracking-[0.02em] transition-colors sm:tracking-[0.04em]",
                compact ? "h-7 flex-1 px-1.5 sm:flex-initial sm:px-2" : "px-2.5 py-1.5",
                active
                  ? "bg-[var(--dial-accent)] text-[var(--dial-accent-fg)] shadow-[var(--dial-shadow)]"
                  : "border-transparent bg-transparent text-[var(--dial-muted)] hover:text-[var(--dial-fg)]",
              )}
              data-variant={active ? "primary" : "ghost"}
            >
              <span
                aria-hidden="true"
                className={cn(
                  "h-1.5 w-1.5 shrink-0 rounded-full",
                  compact && "hidden sm:inline-block",
                )}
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
          className={cn(
            "dial-btn dial-tactile dial-focus-ring inline-flex cursor-pointer items-center gap-1.5 border border-[var(--dial-border-strong)] bg-[var(--dial-surface-elevated)] font-[family-name:var(--dial-font-mono)] text-[11px] font-semibold uppercase text-[var(--dial-fg)]",
            compact ? "h-7 w-7 justify-center p-0 sm:h-8 sm:w-auto sm:px-2" : "h-8 px-2",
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
          aria-label={sound ? "Mute tactile audio" : "Enable tactile audio"}
          data-variant={sound ? "secondary" : "recessed"}
          className={cn(
            "dial-btn dial-tactile dial-focus-ring inline-flex cursor-pointer items-center gap-1.5 border font-[family-name:var(--dial-font-mono)] text-[11px] font-semibold uppercase",
            compact ? "h-7 w-7 justify-center p-0 sm:h-8 sm:w-auto sm:px-2" : "h-8 px-2",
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
