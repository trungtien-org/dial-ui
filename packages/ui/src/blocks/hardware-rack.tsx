/**
 * @registry
 * name="hardware-rack"
 * type="block"
 * title="HardwareRack"
 * description="3U Eurorack & industrial instrument rack enclosure with anodized mounting rails, corner hex screws, and modular HP bays."
 */

import * as React from "react";
import { cn } from "../lib/cn";

export interface HardwareRackProps extends React.HTMLAttributes<HTMLDivElement> {
  title?: string;
  modelCode?: string;
  status?: string;
}

export function HardwareRack({
  title,
  modelCode,
  status,
  className,
  children,
  ...props
}: HardwareRackProps) {
  return (
    <section
      className={cn(
        "dial-panel relative overflow-hidden border-[var(--dial-border-strong)]",
        className,
      )}
      {...props}
    >
      {/* Top anodized mounting rail */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--dial-border)] bg-[var(--dial-recessed)]/85 px-4 py-2">
        <div className="flex items-center gap-2.5">
          <span
            aria-hidden="true"
            className="h-2.5 w-2.5 rounded-full border border-[var(--dial-border-strong)] bg-[var(--dial-surface-elevated)] shadow-inner"
          />
          {title && (
            <span className="font-[family-name:var(--dial-font-mono)] text-xs font-bold tracking-[0.1em] text-[var(--dial-fg)] uppercase">
              {title}
            </span>
          )}
          {modelCode && (
            <span className="rounded bg-[var(--dial-surface)] px-1.5 py-0.5 font-[family-name:var(--dial-font-mono)] text-[10px] font-semibold text-[var(--dial-muted)]">
              {modelCode}
            </span>
          )}
        </div>
        <div className="flex items-center gap-2.5">
          {status && (
            <span className="inline-flex items-center gap-1.5 font-[family-name:var(--dial-font-mono)] text-[10px] font-semibold tracking-wider text-[var(--dial-success)] uppercase">
              <span className="h-1.5 w-1.5 rounded-full bg-[var(--dial-success)] shadow-[0_0_6px_var(--dial-success)]" />
              {status}
            </span>
          )}
          <span
            aria-hidden="true"
            className="h-2.5 w-2.5 rounded-full border border-[var(--dial-border-strong)] bg-[var(--dial-surface-elevated)] shadow-inner"
          />
        </div>
      </div>

      {/* Rack body */}
      <div className="p-4">{children}</div>

      {/* Bottom perforated acoustic rail */}
      <div
        aria-hidden="true"
        className="dial-grille h-2 w-full border-t border-[var(--dial-border)] opacity-45"
      />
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
        "dial-panel relative flex flex-col gap-3 p-3.5",
        className,
      )}
      {...props}
    >
      <div className="flex items-center justify-between border-b border-[var(--dial-border)] pb-2">
        <span className="font-[family-name:var(--dial-font-mono)] text-[11px] font-bold tracking-[0.1em] text-[var(--dial-fg)] uppercase">
          {name}
        </span>
        {hp && <span className="dial-etched text-[10px]">{hp}</span>}
      </div>
      {children}
    </div>
  );
}
