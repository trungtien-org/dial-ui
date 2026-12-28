/**
 * @registry
 * name="save-slots"
 * type="block"
 * title="SaveSlots"
 * description="Analog synth preset memory bank with 6 interactive recall, overwrite, and erase slots plus illuminated active slot LED."
 * dependencies="clsx,tailwind-merge"
 */

import * as React from "react";
import { TrashIcon } from "../icons/DialIcon";
import { cn } from "../lib/cn";
import { useDial } from "../provider/DialProvider";

export interface PresetSlot {
  id: string;
  bank: string;
  name: string | null;
  updatedAt?: string;
}

export interface SaveSlotsProps extends React.HTMLAttributes<HTMLDivElement> {
  initialSlots?: PresetSlot[];
  onRecall?: (slot: PresetSlot) => void;
}

const DEFAULT_SLOTS: PresetSlot[] = [
  { id: "s1", bank: "A-01", name: "Warm Braun Pad", updatedAt: "12:40" },
  { id: "s2", bank: "A-02", name: "Acid 303 Bass", updatedAt: "13:15" },
  { id: "s3", bank: "A-03", name: "FM Glass Bell", updatedAt: "13:52" },
  { id: "s4", bank: "B-01", name: null },
  { id: "s5", bank: "B-02", name: "Cockpit Drone", updatedAt: "14:01" },
  { id: "s6", bank: "B-03", name: null },
];

export function SaveSlots({
  initialSlots = DEFAULT_SLOTS,
  onRecall,
  className,
  ...props
}: SaveSlotsProps) {
  const { playSound } = useDial();
  const [slots, setSlots] = React.useState<PresetSlot[]>(initialSlots);
  const [activeId, setActiveId] = React.useState<string>("s1");

  const saveToSlot = (id: string) => {
    playSound("toggle-on");
    const now = new Date();
    const stamp = `${String(now.getHours()).padStart(2, "0")}:${String(now.getMinutes()).padStart(2, "0")}`;
    setSlots((prev) =>
      prev.map((s) =>
        s.id === id ? { ...s, name: s.name ?? `Patch ${s.bank}`, updatedAt: stamp } : s,
      ),
    );
    setActiveId(id);
  };

  const clearSlot = (id: string) => {
    playSound("toggle-off");
    setSlots((prev) =>
      prev.map((s) => (s.id === id ? { ...s, name: null, updatedAt: undefined } : s)),
    );
  };

  return (
    <div className={cn("dial-panel flex flex-col gap-3 p-4", className)} {...props}>
      <div className="flex items-center justify-between gap-2">
        <span className="dial-etched">PRESET MEMORY BANK</span>
        <span className="dial-screen px-2 py-0.5 text-[10px]">
          ACTIVE: {slots.find((s) => s.id === activeId)?.bank ?? "--"}
        </span>
      </div>

      <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
        {slots.map((slot) => {
          const isActive = slot.id === activeId;
          return (
            <div
              key={slot.id}
              className={cn(
                "dial-recessed flex flex-col justify-between gap-2 p-2.5 transition",
                isActive && "border-[var(--dial-accent)] bg-[var(--dial-surface-elevated)]",
              )}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="flex items-center gap-1.5 font-[family-name:var(--dial-font-mono)] text-[11px] font-bold text-[var(--dial-fg)]">
                  <span
                    className={cn(
                      "h-2 w-2 rounded-full",
                      isActive
                        ? "bg-[var(--dial-accent)] shadow-[0_0_7px_var(--dial-accent)]"
                        : slot.name
                          ? "bg-[var(--dial-success)]"
                          : "bg-[var(--dial-border-strong)]",
                    )}
                  />
                  {slot.bank}
                </span>
                {slot.updatedAt && (
                  <span className="dial-tabular font-[family-name:var(--dial-font-mono)] text-[10px] text-[var(--dial-muted)]">
                    {slot.updatedAt}
                  </span>
                )}
              </div>

              <div className="truncate text-xs font-medium text-[var(--dial-fg)]">
                {slot.name ?? <span className="italic text-[var(--dial-muted)]">Empty slot</span>}
              </div>

              <div className="flex items-center justify-between gap-1.5">
                {slot.name ? (
                  <>
                    <button
                      type="button"
                      onClick={() => {
                        playSound("detent", 0.75);
                        setActiveId(slot.id);
                        onRecall?.(slot);
                      }}
                      className="dial-tactile flex-1 cursor-pointer rounded-[var(--dial-radius-sm)] bg-[var(--dial-accent)] py-1 font-[family-name:var(--dial-font-mono)] text-[10px] font-bold text-[var(--dial-accent-fg)]"
                    >
                      RECALL
                    </button>
                    <button
                      type="button"
                      aria-label={`Erase ${slot.bank}`}
                      onClick={() => clearSlot(slot.id)}
                      className="inline-flex h-6 w-6 cursor-pointer items-center justify-center rounded border border-[var(--dial-border)] text-[var(--dial-muted)] hover:text-[var(--dial-danger)]"
                    >
                      <TrashIcon size={11} />
                    </button>
                  </>
                ) : (
                  <button
                    type="button"
                    onClick={() => saveToSlot(slot.id)}
                    className="dial-tactile w-full cursor-pointer rounded-[var(--dial-radius-sm)] border border-[var(--dial-border-strong)] bg-[var(--dial-surface)] py-1 font-[family-name:var(--dial-font-mono)] text-[10px] font-bold text-[var(--dial-fg)] hover:border-[var(--dial-accent)]"
                  >
                    STORE PRESET
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
