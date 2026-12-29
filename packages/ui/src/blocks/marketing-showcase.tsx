/**
 * @registry
 * name="marketing-showcase"
 * type="block"
 * title="MarketingShowcase"
 * description="Industrial Bento product showcase combining feature spec modules, live telemetry proof metrics, and engineer quotes."
 * dependencies="clsx,tailwind-merge"
 */

import * as React from "react";
import { CpuIcon, OscilloscopeIcon, SparkIcon } from "../icons/DialIcon";
import { cn } from "../lib/cn";

export interface MarketingShowcaseProps extends React.HTMLAttributes<HTMLDivElement> {
  headline?: string;
}

export function MarketingShowcase({
  headline = "Precision Hardware Craft for React 19",
  className,
  ...props
}: MarketingShowcaseProps) {
  return (
    <div className={cn("grid gap-3 md:grid-cols-12", className)} {...props}>
      <div className="dial-panel flex flex-col justify-between gap-3 p-5 md:col-span-7">
        <div>
          <span className="dial-etched text-[var(--dial-accent)]">SPECIFICATION BENTO</span>
          <h3 className="mt-1 font-[family-name:var(--dial-font-display)] text-xl font-bold text-[var(--dial-fg)]">
            {headline}
          </h3>
          <p className="mt-1.5 text-xs text-[var(--dial-muted)] leading-relaxed">
            Engineered with smooth antialiased vector geometry, zero pixel-art artifacts, and procedural Web Audio detents across 5 distinct industrial design eras.
          </p>
        </div>
        <div className="grid grid-cols-3 gap-2">
          {[
            { k: "ITEMS", v: "101+" },
            { k: "THEMES", v: "5 × 2" },
            { k: "AUDIO", v: "0 KB" },
          ].map((stat) => (
            <div key={stat.k} className="dial-recessed p-2.5 text-center">
              <div className="dial-tabular font-[family-name:var(--dial-font-mono)] text-base font-bold text-[var(--dial-fg)]">
                {stat.v}
              </div>
              <div className="dial-etched text-[11px]">{stat.k}</div>
            </div>
          ))}
        </div>
      </div>

      <div className="grid gap-3 md:col-span-5">
        <div className="dial-panel flex items-start gap-3 p-4">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[var(--dial-radius-sm)] bg-[var(--dial-recessed)] text-[var(--dial-accent)]">
            <OscilloscopeIcon size={18} />
          </span>
          <div>
            <div className="text-xs font-bold text-[var(--dial-fg)]">Smooth Vector CRT & SVG</div>
            <p className="mt-0.5 text-[11px] text-[var(--dial-muted)]">
              HiDPI Canvas oscilloscopes, spring-damper VU needles, and catenary patch cords.
            </p>
          </div>
        </div>

        <div className="dial-panel flex items-start gap-3 p-4">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[var(--dial-radius-sm)] bg-[var(--dial-recessed)] text-[var(--dial-accent-3)]">
            <CpuIcon size={18} />
          </span>
          <div>
            <div className="text-xs font-bold text-[var(--dial-fg)]">Dual Distribution + MCP</div>
            <p className="mt-0.5 text-[11px] text-[var(--dial-muted)]">
              Install via npm or copy individual source files with @dial-ui/cli and built-in stdio MCP.
            </p>
          </div>
        </div>

        <div className="dial-screen flex items-center justify-between gap-2 px-4 py-3 text-xs">
          <span className="inline-flex items-center gap-1.5">
            <SparkIcon size={13} className="text-[var(--dial-screen-accent)]" />
            "Feels like a physical Braun + OP-1 rack in the browser."
          </span>
          <span className="opacity-60">— DSP LAB</span>
        </div>
      </div>
    </div>
  );
}
