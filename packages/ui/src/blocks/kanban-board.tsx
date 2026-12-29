/**
 * @registry
 * name="kanban-board"
 * type="block"
 * title="KanbanBoard"
 * description="Interactive hardware dispatch Kanban board with multi-column routing, priority LEDs, quick card entry, and lane transfer controls."
 * dependencies="clsx,tailwind-merge"
 */

import * as React from "react";
import { ChevronLeftIcon, ChevronRightIcon, PlusIcon } from "../icons/DialIcon";
import { cn } from "../lib/cn";
import { useDial } from "../provider/DialProvider";

export type KanbanColumnId = "queued" | "active" | "verified";

export interface KanbanCardItem {
  id: string;
  code: string;
  title: string;
  column: KanbanColumnId;
  priority: "low" | "med" | "high";
}

export interface KanbanBoardProps extends React.HTMLAttributes<HTMLDivElement> {
  initialCards?: KanbanCardItem[];
}

const COLUMNS: Array<{ id: KanbanColumnId; label: string }> = [
  { id: "queued", label: "QUEUED" },
  { id: "active", label: "IN BENCH" },
  { id: "verified", label: "VERIFIED" },
];

const DEFAULT_CARDS: KanbanCardItem[] = [
  { id: "k1", code: "DL-101", title: "Calibrate 1V/Oct DAC", column: "queued", priority: "high" },
  { id: "k2", code: "DL-104", title: "Test OLED contrast sweep", column: "queued", priority: "med" },
  { id: "k3", code: "DL-108", title: "Wire catenary cable drag", column: "active", priority: "high" },
  { id: "k4", code: "DL-112", title: "Verify NVIS emerald HUD", column: "verified", priority: "low" },
];

export function KanbanBoard({
  initialCards = DEFAULT_CARDS,
  className,
  ...props
}: KanbanBoardProps) {
  const { playSound } = useDial();
  const [cards, setCards] = React.useState<KanbanCardItem[]>(initialCards);
  const [draft, setDraft] = React.useState("");

  const move = (id: string, dir: -1 | 1) => {
    const order: KanbanColumnId[] = ["queued", "active", "verified"];
    setCards((prev) =>
      prev.map((c) => {
        if (c.id !== id) return c;
        const idx = order.indexOf(c.column);
        const nextIdx = Math.max(0, Math.min(order.length - 1, idx + dir));
        if (nextIdx !== idx) playSound("detent", nextIdx / 2);
        return { ...c, column: order[nextIdx] };
      }),
    );
  };

  const addCard = () => {
    const clean = draft.trim();
    if (!clean) return;
    playSound("toggle-on");
    setCards((prev) => [
      {
        id: `k-${Date.now()}`,
        code: `DL-${115 + prev.length}`,
        title: clean,
        column: "queued",
        priority: "med",
      },
      ...prev,
    ]);
    setDraft("");
  };

  return (
    <div className={cn("dial-panel flex flex-col gap-3.5 p-4", className)} {...props}>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="dial-etched">DISPATCH KANBAN RACK</span>
        <div className="flex items-center gap-1.5">
          <input
            type="text"
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") addCard();
            }}
            placeholder="New work order..."
            className="dial-recessed h-8 w-44 px-2.5 text-xs text-[var(--dial-fg)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--dial-accent)] placeholder:text-[var(--dial-muted)]"
          />
          <button
            type="button"
            onClick={addCard}
            className="dial-tactile dial-focus-ring inline-flex h-8 cursor-pointer items-center gap-1 rounded-[var(--dial-radius-sm)] bg-[var(--dial-accent)] px-2.5 font-[family-name:var(--dial-font-mono)] text-[11px] font-bold text-[var(--dial-accent-fg)]"
          >
            <PlusIcon size={13} /> ADD
          </button>
        </div>
      </div>

      <div className="grid gap-3 md:grid-cols-3">
        {COLUMNS.map((col, colIdx) => {
          const items = cards.filter((c) => c.column === col.id);
          return (
            <div key={col.id} className="dial-recessed flex flex-col gap-2 p-2.5">
              <div className="flex items-center justify-between border-b border-[var(--dial-border)] pb-1.5">
                <span className="dial-etched">{col.label}</span>
                <span className="dial-tabular rounded bg-[var(--dial-surface)] px-1.5 py-0.5 font-[family-name:var(--dial-font-mono)] text-[11px] font-bold text-[var(--dial-fg)]">
                  {items.length}
                </span>
              </div>

              <div className="flex flex-col gap-2">
                {items.map((card) => (
                  <div
                    key={card.id}
                    className="dial-panel flex flex-col gap-2 p-2.5 text-xs"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-[family-name:var(--dial-font-mono)] text-[11px] font-bold text-[var(--dial-muted)]">
                        {card.code}
                      </span>
                      <span
                        className="h-2 w-2 rounded-full"
                        title={`Priority: ${card.priority}`}
                        style={{
                          backgroundColor:
                            card.priority === "high"
                              ? "var(--dial-danger)"
                              : card.priority === "med"
                                ? "var(--dial-warning)"
                                : "var(--dial-success)",
                        }}
                      />
                    </div>
                    <div className="font-medium text-[var(--dial-fg)] leading-snug">
                      {card.title}
                    </div>
                    <div className="flex items-center justify-end gap-1 pt-0.5">
                      <button
                        type="button"
                        disabled={colIdx === 0}
                        aria-label={`Move ${card.code} left`}
                        onClick={() => move(card.id, -1)}
                        className="inline-flex h-6 w-6 cursor-pointer items-center justify-center rounded border border-[var(--dial-border)] bg-[var(--dial-recessed)] text-[var(--dial-fg)] disabled:opacity-30"
                      >
                        <ChevronLeftIcon size={12} />
                      </button>
                      <button
                        type="button"
                        disabled={colIdx === COLUMNS.length - 1}
                        aria-label={`Move ${card.code} right`}
                        onClick={() => move(card.id, 1)}
                        className="inline-flex h-6 w-6 cursor-pointer items-center justify-center rounded border border-[var(--dial-border)] bg-[var(--dial-recessed)] text-[var(--dial-fg)] disabled:opacity-30"
                      >
                        <ChevronRightIcon size={12} />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
