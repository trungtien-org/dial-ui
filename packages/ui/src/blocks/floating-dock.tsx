/**
 * @registry
 * name="floating-dock"
 * type="block"
 * title="FloatingDock & FolderDeck"
 * description="Machined bottom hardware instrument launcher dock and interactive patch-card FolderDeck stack with tactile selection feedback."
 * dependencies="clsx,tailwind-merge"
 */

import * as React from "react";
import {
  CpuIcon,
  DialKnobIcon,
  FolderIcon,
  OscilloscopeIcon,
  PatchCableIcon,
  TerminalIcon,
} from "../icons/DialIcon";
import { cn } from "../lib/cn";
import { useDial } from "../provider/DialProvider";

export interface DockItem {
  id: string;
  label: string;
  active?: boolean;
}

export interface FloatingDockProps extends React.HTMLAttributes<HTMLDivElement> {
  items?: DockItem[];
  onSelectItem?: (id: string) => void;
}

const DEFAULT_DOCK: DockItem[] = [
  { id: "knobs", label: "Encoders" },
  { id: "scope", label: "Scope" },
  { id: "patch", label: "Patch Bay" },
  { id: "dsp", label: "DSP Core" },
  { id: "tty", label: "Terminal" },
];

export function FloatingDock({
  items = DEFAULT_DOCK,
  onSelectItem,
  className,
  ...props
}: FloatingDockProps) {
  const { playSound } = useDial();
  const [selected, setSelected] = React.useState(items[0]?.id ?? "knobs");
  const icons = [DialKnobIcon, OscilloscopeIcon, PatchCableIcon, CpuIcon, TerminalIcon];

  return (
    <div className={cn("flex flex-col items-center gap-2", className)} {...props}>
      <div className="dial-panel-elevated inline-flex items-center gap-1.5 px-2.5 py-2">
        {items.map((item, idx) => {
          const Icon = icons[idx % icons.length];
          const isActive = item.id === selected;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                playSound("detent", idx / Math.max(1, items.length - 1));
                setSelected(item.id);
                onSelectItem?.(item.id);
              }}
              className={cn(
                "dial-tactile dial-focus-ring group relative flex h-11 w-11 cursor-pointer flex-col items-center justify-center rounded-[var(--dial-radius-sm)] border transition-[transform,opacity,background-color,border-color,color,box-shadow]",
                isActive
                  ? "border-[var(--dial-accent)] bg-[var(--dial-accent)] text-[var(--dial-accent-fg)] shadow-[var(--dial-shadow)]"
                  : "border-[var(--dial-border)] bg-[var(--dial-recessed)] text-[var(--dial-fg)] hover:border-[var(--dial-accent)]",
              )}
              title={item.label}
              aria-label={item.label}
            >
              <span className="dial-dock-lift inline-flex items-center justify-center">
                <Icon size={18} />
              </span>
              {isActive && (
                <span className="absolute -bottom-1 h-1 w-4 rounded-full bg-[var(--dial-accent)]" />
              )}
            </button>
          );
        })}
      </div>
      <span className="dial-etched">
        ACTIVE MODULE: {items.find((i) => i.id === selected)?.label ?? ""}
      </span>
    </div>
  );
}

export interface FolderDeckProps extends React.HTMLAttributes<HTMLDivElement> {
  label?: string;
  cards?: Array<{ id: string; code: string; title: string }>;
}

export function FolderDeck({
  label = "PATCH SCHEMATICS",
  cards = [
    { id: "f1", code: "SCH-01", title: "Ladder VCF 24dB" },
    { id: "f2", code: "SCH-02", title: "Dual VCO FM Matrix" },
    { id: "f3", code: "SCH-03", title: "Spring VU Ballistics" },
  ],
  className,
  ...props
}: FolderDeckProps) {
  const { playSound } = useDial();
  const [open, setOpen] = React.useState(true);

  return (
    <div className={cn("dial-panel flex flex-col gap-2.5 p-3.5", className)} {...props}>
      <button
        type="button"
        onClick={() => {
          playSound(open ? "toggle-off" : "toggle-on");
          setOpen((v) => !v);
        }}
        className="flex cursor-pointer items-center justify-between gap-2 text-left"
      >
        <span className="flex items-center gap-2 font-[family-name:var(--dial-font-mono)] text-xs font-bold text-[var(--dial-fg)]">
          <FolderIcon size={15} className="text-[var(--dial-accent)]" />
          {label}
        </span>
        <span className="dial-etched text-[11px]">
          {open ? "COLLAPSE" : `${cards.length} CARDS`}
        </span>
      </button>

      {open && (
        <div className="grid gap-1.5 sm:grid-cols-3">
          {cards.map((c) => (
            <div key={c.id} className="dial-recessed p-2.5 text-xs">
              <div className="font-[family-name:var(--dial-font-mono)] text-[11px] font-bold text-[var(--dial-accent)]">
                {c.code}
              </div>
              <div className="mt-0.5 font-semibold text-[var(--dial-fg)]">{c.title}</div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
