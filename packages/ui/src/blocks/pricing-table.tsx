/**
 * @registry
 * name="pricing-table"
 * type="block"
 * title="PricingTable"
 * description="Three-tier industrial hardware pricing matrix featuring a tactile Monthly/Yearly billing toggle switch and calibrated tabular rates."
 * dependencies="clsx,tailwind-merge"
 */

import * as React from "react";
import { CheckIcon } from "../icons/DialIcon";
import { cn } from "../lib/cn";
import { useDial } from "../provider/DialProvider";

export interface PricingTier {
  id: string;
  code: string;
  name: string;
  monthly: number;
  yearly: number;
  featured?: boolean;
  features: string[];
}

export interface PricingTableProps extends React.HTMLAttributes<HTMLDivElement> {
  tiers?: PricingTier[];
  onSelectTier?: (tierId: string, billing: "monthly" | "yearly") => void;
}

const DEFAULT_TIERS: PricingTier[] = [
  {
    id: "bench",
    code: "MOD-01",
    name: "Workbench",
    monthly: 0,
    yearly: 0,
    features: ["All 5 hardware eras", "101 MIT components", "Procedural Web Audio"],
  },
  {
    id: "studio",
    code: "MOD-02",
    name: "Studio Rack",
    monthly: 29,
    yearly: 24,
    featured: true,
    features: ["Custom token themes", "Priority MCP skills", "Multi-seat Figma & React kit", "Dedicated telemetry presets"],
  },
  {
    id: "avionics",
    code: "MOD-03",
    name: "Avionics Fleet",
    monthly: 99,
    yearly: 79,
    features: ["Unlimited org racks", "Hardware-grade SLA", "Custom CAD/SVG icon packs", "Direct engineering support"],
  },
];

export function PricingTable({
  tiers = DEFAULT_TIERS,
  onSelectTier,
  className,
  ...props
}: PricingTableProps) {
  const { playSound } = useDial();
  const [billing, setBilling] = React.useState<"monthly" | "yearly">("yearly");
  const [chosen, setChosen] = React.useState<string>("studio");

  return (
    <div className={cn("flex flex-col gap-4", className)} {...props}>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="dial-etched">HARDWARE LICENSE MATRIX</span>
        <div className="dial-recessed inline-flex items-center p-0.5">
          {(["monthly", "yearly"] as const).map((b) => (
            <button
              key={b}
              type="button"
              onClick={() => {
                playSound("toggle-on");
                setBilling(b);
              }}
              className={cn(
                "cursor-pointer rounded-[var(--dial-radius-sm)] px-3 py-1 font-[family-name:var(--dial-font-mono)] text-[11px] font-bold uppercase",
                billing === b
                  ? "bg-[var(--dial-accent)] text-[var(--dial-accent-fg)]"
                  : "text-[var(--dial-muted)]",
              )}
            >
              {b === "yearly" ? "YEARLY -20%" : "MONTHLY"}
            </button>
          ))}
        </div>
      </div>

      <div className="grid gap-3 md:grid-cols-3">
        {tiers.map((tier) => {
          const price = billing === "yearly" ? tier.yearly : tier.monthly;
          const isSelected = chosen === tier.id;
          return (
            <div
              key={tier.id}
              className={cn(
                "dial-panel flex flex-col justify-between gap-4 p-4 transition",
                tier.featured && "border-[var(--dial-accent)] ring-1 ring-[var(--dial-accent)]",
              )}
            >
              <div>
                <div className="flex items-center justify-between">
                  <span className="dial-etched">{tier.code}</span>
                  {tier.featured && (
                    <span className="rounded bg-[var(--dial-accent)] px-1.5 py-0.5 font-[family-name:var(--dial-font-mono)] text-[11px] font-bold text-[var(--dial-accent-fg)] uppercase">
                      RECOMMENDED
                    </span>
                  )}
                </div>
                <h4 className="mt-1 font-[family-name:var(--dial-font-display)] text-base font-bold text-[var(--dial-fg)]">
                  {tier.name}
                </h4>
                <div className="mt-2 flex items-baseline gap-1">
                  <span className="dial-tabular font-[family-name:var(--dial-font-mono)] text-2xl font-bold text-[var(--dial-fg)]">
                    ${price}
                  </span>
                  <span className="font-[family-name:var(--dial-font-mono)] text-[11px] text-[var(--dial-muted)]">
                    /mo
                  </span>
                </div>

                <ul className="mt-3 flex flex-col gap-1.5 text-xs text-[var(--dial-muted)]">
                  {tier.features.map((feat) => (
                    <li key={feat} className="flex items-center gap-2">
                      <CheckIcon size={12} className="shrink-0 text-[var(--dial-success)]" />
                      <span>{feat}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <button
                type="button"
                onClick={() => {
                  playSound("detent", 0.75);
                  setChosen(tier.id);
                  onSelectTier?.(tier.id, billing);
                }}
                className={cn(
                  "dial-tactile dial-focus-ring h-9 w-full cursor-pointer rounded-[var(--dial-radius-sm)] font-[family-name:var(--dial-font-mono)] text-xs font-bold uppercase",
                  isSelected
                    ? "bg-[var(--dial-accent)] text-[var(--dial-accent-fg)]"
                    : "border border-[var(--dial-border-strong)] bg-[var(--dial-surface-elevated)] text-[var(--dial-fg)]",
                )}
              >
                {isSelected ? "SELECTED" : `DEPLOY ${tier.name.toUpperCase()}`}
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
}
