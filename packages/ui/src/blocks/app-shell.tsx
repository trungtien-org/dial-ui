/**
 * @registry
 * name="app-shell"
 * type="block"
 * title="AppShell"
 * description="Complete hardware workstation layout featuring collapsible rail sidebar, anodized topbar, status LEDs, and main rack viewport."
 * dependencies="clsx,tailwind-merge"
 */

import * as React from "react";
import { CpuIcon, LayersIcon, MenuIcon, OscilloscopeIcon, SlidersIcon } from "../icons/DialIcon";
import { cn } from "../lib/cn";
import { useDial } from "../provider/DialProvider";

export interface AppShellNavItem {
  id: string;
  label: string;
  badge?: string;
}

export interface AppShellProps extends React.HTMLAttributes<HTMLDivElement> {
  brand?: string;
  navItems?: AppShellNavItem[];
  children?: React.ReactNode;
}

const DEFAULT_NAV: AppShellNavItem[] = [
  { id: "telemetry", label: "Telemetry", badge: "LIVE" },
  { id: "routing", label: "Patch Bus" },
  { id: "compute", label: "DSP Nodes", badge: "4" },
  { id: "settings", label: "Calibration" },
];

export function AppShell({
  brand = "DIAL-OS // RACK",
  navItems = DEFAULT_NAV,
  children,
  className,
  ...props
}: AppShellProps) {
  const { playSound } = useDial();
  const [collapsed, setCollapsed] = React.useState(false);
  const [active, setActive] = React.useState(navItems[0]?.id ?? "telemetry");

  const icons = [OscilloscopeIcon, LayersIcon, CpuIcon, SlidersIcon];

  return (
    <div
      className={cn("dial-panel flex min-h-[260px] flex-col overflow-hidden", className)}
      {...props}
    >
      {/* Topbar */}
      <div className="flex items-center justify-between gap-3 border-b border-[var(--dial-border)] bg-[var(--dial-surface-elevated)] px-3.5 py-2">
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            aria-label="Toggle sidebar"
            onClick={() => {
              playSound("click");
              setCollapsed((c) => !c);
            }}
            className="dial-tactile inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-[var(--dial-radius-sm)] border border-[var(--dial-border)] bg-[var(--dial-recessed)] text-[var(--dial-fg)]"
          >
            <MenuIcon size={14} />
          </button>
          <span className="font-[family-name:var(--dial-font-mono)] text-xs font-bold tracking-[0.08em] text-[var(--dial-fg)]">
            {brand}
          </span>
        </div>
        <div className="flex items-center gap-2 font-[family-name:var(--dial-font-mono)] text-[11px] text-[var(--dial-muted)]">
          <span className="h-2 w-2 rounded-full bg-[var(--dial-success)] shadow-[0_0_6px_var(--dial-success)]" />
          <span>BUS NOMINAL</span>
        </div>
      </div>

      {/* Body */}
      <div className="flex flex-1 flex-col sm:flex-row">
        <aside
          className={cn(
            "border-b border-[var(--dial-border)] bg-[var(--dial-recessed)] p-2 transition-[transform,opacity,background-color,border-color,color,box-shadow] sm:border-r sm:border-b-0",
            collapsed ? "sm:w-14" : "sm:w-44",
          )}
        >
          <nav className="flex flex-row gap-1 overflow-x-auto sm:flex-col">
            {navItems.map((item, idx) => {
              const Icon = icons[idx % icons.length];
              const isActive = item.id === active;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    playSound("detent", 0.5);
                    setActive(item.id);
                  }}
                  className={cn(
                    "flex cursor-pointer items-center justify-between gap-2 rounded-[var(--dial-radius-sm)] px-2.5 py-2 text-xs font-semibold transition",
                    isActive
                      ? "bg-[var(--dial-accent)] text-[var(--dial-accent-fg)]"
                      : "text-[var(--dial-fg)] hover:bg-[var(--dial-surface)]",
                  )}
                >
                  <span className="flex items-center gap-2 truncate">
                    <Icon size={14} />
                    {!collapsed && <span className="truncate">{item.label}</span>}
                  </span>
                  {!collapsed && item.badge && (
                    <span className="rounded bg-black/15 px-1.5 py-0.5 font-[family-name:var(--dial-font-mono)] text-[11px]">
                      {item.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </aside>

        <div className="flex-1 p-4">
          {children ?? (
            <div className="dial-recessed flex h-full flex-col justify-between gap-3 p-4">
              <div>
                <span className="dial-etched">ACTIVE BAY // {active.toUpperCase()}</span>
                <h4 className="mt-1 font-[family-name:var(--dial-font-display)] text-base font-bold text-[var(--dial-fg)]">
                  Rack Workspace Ready
                </h4>
                <p className="mt-1 text-xs text-[var(--dial-muted)] leading-relaxed">
                  Sidebar collapses cleanly into icon rail mode while preserving topbar status telemetry.
                </p>
              </div>
              <div className="dial-screen px-3 py-2 text-[11px]">
                ROUTE: /workstation/{active} · FRAME: 1440×900 · SYNC: LOCKED
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
