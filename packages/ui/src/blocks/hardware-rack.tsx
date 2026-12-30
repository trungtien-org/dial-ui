/**
 * @registry
 * name="hardware-rack"
 * type="block"
 * title="HardwareRack"
 * description="Adaptive industrial instrument enclosure that morphs rails, screws, HUD brackets, perforated acoustic grilles, and CRT bezels across all 5 dial-ui eras."
 */

import * as React from "react";
import { cn } from "../lib/cn";
import { useDial } from "../provider/DialProvider";

export interface HardwareRackProps extends React.HTMLAttributes<HTMLDivElement> {
  title?: string;
  modelCode?: string;
  status?: string;
}

function SlottedScrew({ className }: { className?: string }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 14 14"
      className={cn("h-3.5 w-3.5 shrink-0", className)}
    >
      <circle
        cx="7"
        cy="7"
        r="5.6"
        fill="var(--dial-surface-elevated)"
        stroke="var(--dial-border-strong)"
        strokeWidth="1.2"
      />
      <circle cx="7" cy="7" r="3.4" fill="var(--dial-recessed)" />
      <line
        x1="4.2"
        y1="9.8"
        x2="9.8"
        y2="4.2"
        stroke="var(--dial-fg)"
        strokeOpacity="0.65"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function HardwareRack({
  title,
  modelCode,
  status,
  className,
  children,
  ...props
}: HardwareRackProps) {
  const { theme } = useDial();

  return (
    <section
      className={cn(
        "dial-panel dial-card relative overflow-hidden border-[var(--dial-border-strong)]",
        className,
      )}
      {...props}
    >
      {/* Era-specific subtle architectural top trim */}
      {theme === "avionics" && (
        <div
          aria-hidden="true"
          className="h-[2px] w-full bg-[var(--dial-accent)]/75"
        />
      )}

      {/* Top instrument mounting rail */}
      <div
        className={cn(
          "flex flex-wrap items-center justify-between gap-x-2.5 gap-y-1.5 border-b border-[var(--dial-border)] px-3 py-2 sm:px-4",
          theme === "eurorack"
            ? "dial-brushed-metal bg-[var(--dial-recessed)]"
            : theme === "oscilloscope"
              ? "bg-[var(--dial-screen-bg)]/85 text-[var(--dial-screen-fg)]"
              : "bg-[var(--dial-recessed)]/85",
        )}
      >
        <div className="flex min-w-0 flex-wrap items-center gap-x-2 gap-y-1">
          {theme === "eurorack" ? (
            <SlottedScrew />
          ) : theme === "field" ? (
            <span aria-hidden="true" className="inline-flex items-center gap-1">
              <span className="h-2 w-2 rounded-full bg-[var(--dial-accent-2)]" />
              <span className="h-2 w-2 rounded-full bg-[var(--dial-accent-3)]" />
              <span className="h-2 w-2 rounded-full bg-[var(--dial-accent-4)]" />
              <span className="h-2 w-2 rounded-full bg-[var(--dial-accent)]" />
            </span>
          ) : theme === "avionics" ? (
            <span
              aria-hidden="true"
              className="font-[family-name:var(--dial-font-mono)] text-xs font-bold text-[var(--dial-accent)]"
            >
              [HUD]
            </span>
          ) : theme === "oscilloscope" ? (
            <span
              aria-hidden="true"
              className="h-2 w-2 rounded-full bg-[var(--dial-screen-fg)] shadow-[0_0_8px_var(--dial-screen-fg)]"
            />
          ) : (
            <span
              aria-hidden="true"
              className="h-2.5 w-2.5 rounded-full bg-[var(--dial-accent)] shadow-[inset_0_1px_0_rgba(255,255,255,0.45)]"
            />
          )}

          {title && (
            <span
              className={cn(
                "whitespace-nowrap font-[family-name:var(--dial-font-mono)] text-xs font-bold tracking-[0.08em] uppercase",
                theme === "oscilloscope" ? "text-[var(--dial-screen-fg)]" : "text-[var(--dial-fg)]",
              )}
            >
              {title}
            </span>
          )}
          {modelCode && (
            <span className="dial-badge whitespace-nowrap rounded bg-[var(--dial-surface)] px-1.5 py-0.5 font-[family-name:var(--dial-font-mono)] text-[11px] font-semibold text-[var(--dial-muted)] border border-[var(--dial-border)]">
              {modelCode}
            </span>
          )}
        </div>

        <div className="flex items-center gap-2.5">
          {status && (
            <span
              className={cn(
                "inline-flex items-center gap-1.5 font-[family-name:var(--dial-font-mono)] text-[11px] font-semibold tracking-wider uppercase",
                theme === "oscilloscope"
                  ? "text-[var(--dial-screen-fg)]"
                  : "text-[var(--dial-success)]",
              )}
            >
              <span
                className={cn(
                  "h-1.5 w-1.5 rounded-full",
                  theme === "oscilloscope"
                    ? "bg-[var(--dial-screen-fg)] shadow-[0_0_6px_var(--dial-screen-fg)]"
                    : "bg-[var(--dial-success)] shadow-[0_0_6px_var(--dial-success)]",
                )}
              />
              {status}
            </span>
          )}
          {theme === "eurorack" ? (
            <SlottedScrew />
          ) : (
            <span
              aria-hidden="true"
              className="h-2 w-2 rounded-full border border-[var(--dial-border-strong)] bg-[var(--dial-surface-elevated)] shadow-inner"
            />
          )}
        </div>
      </div>

      {/* Rack body */}
      <div className="p-4">{children}</div>

      {/* Clean era-specific structural bottom seam (zero fake serial plates) */}
      {theme === "eurorack" && (
        <div
          aria-hidden="true"
          className="dial-brushed-metal flex items-center justify-between border-t border-[var(--dial-border)] bg-[var(--dial-recessed)]/75 px-3 py-1.5"
        >
          <SlottedScrew />
          <span className="h-[1px] flex-1 mx-3 bg-[var(--dial-border)]/70" />
          <SlottedScrew />
        </div>
      )}
    </section>
  );
}

export interface RackModuleProps extends React.HTMLAttributes<HTMLDivElement> {
  name: string;
  hp?: string;
}

export function RackModule({ name, hp, className, children, ...props }: RackModuleProps) {
  return (
    <div
      className={cn(
        "dial-panel dial-card relative flex flex-col gap-3 p-3.5",
        className,
      )}
      {...props}
    >
      <div className="flex items-center justify-between border-b border-[var(--dial-border)] pb-2">
        <span className="font-[family-name:var(--dial-font-mono)] text-[11px] font-bold tracking-[0.1em] text-[var(--dial-fg)] uppercase">
          {name}
        </span>
        {hp && <span className="dial-etched text-[11px]">{hp}</span>}
      </div>
      {children}
    </div>
  );
}
