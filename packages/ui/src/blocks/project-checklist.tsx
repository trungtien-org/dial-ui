/**
 * @registry
 * name="project-checklist"
 * type="block"
 * title="ProjectChecklist"
 * description="Avionics cockpit pre-flight checklist with grouped verification switches, completion gauge, and READY-FOR-FLIGHT annunciator."
 * dependencies="clsx,tailwind-merge"
 */

import * as React from "react";
import { CheckIcon } from "../icons/DialIcon";
import { cn } from "../lib/cn";
import { useDial } from "../provider/DialProvider";

export interface ChecklistItem {
  id: string;
  code: string;
  label: string;
  done: boolean;
}

export interface ProjectChecklistProps extends React.HTMLAttributes<HTMLDivElement> {
  title?: string;
  initialItems?: ChecklistItem[];
}

const DEFAULT_ITEMS: ChecklistItem[] = [
  { id: "c1", code: "CHK-01", label: "Verify 5 hardware eras × Light/Dark contrast", done: true },
  { id: "c2", code: "CHK-02", label: "Run typecheck, Vitest & CLI MCP protocol suite", done: true },
  { id: "c3", code: "CHK-03", label: "Confirm 100% live registry showcase coverage", done: false },
  { id: "c4", code: "CHK-04", label: "Inspect Playwright Visual QA screenshots", done: false },
];

export function ProjectChecklist({
  title = "PRE-FLIGHT CHECKLIST",
  initialItems = DEFAULT_ITEMS,
  className,
  ...props
}: ProjectChecklistProps) {
  const { playSound } = useDial();
  const [items, setItems] = React.useState<ChecklistItem[]>(initialItems);

  const completed = items.filter((i) => i.done).length;
  const pct = Math.round((completed / Math.max(1, items.length)) * 100);
  const allReady = completed === items.length && items.length > 0;

  return (
    <div className={cn("dial-panel flex flex-col gap-3 p-4", className)} {...props}>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="dial-etched">{title}</span>
        <span
          className={cn(
            "dial-tabular rounded-[var(--dial-radius-sm)] px-2 py-0.5 font-[family-name:var(--dial-font-mono)] text-[11px] font-bold uppercase",
            allReady
              ? "bg-[var(--dial-success)] text-white"
              : "bg-[var(--dial-recessed)] text-[var(--dial-fg)]",
          )}
        >
          {allReady ? "READY FOR FLIGHT" : `${completed}/${items.length} VERIFIED`}
        </span>
      </div>

      <div className="h-2 w-full overflow-hidden rounded-full bg-[var(--dial-track-bg)]">
        <div
          className="h-full rounded-full transition-[transform,opacity,background-color,border-color,color,box-shadow]"
          style={{
            width: `${pct}%`,
            backgroundColor: allReady ? "var(--dial-success)" : "var(--dial-accent)",
          }}
        />
      </div>

      <div className="flex flex-col gap-1.5">
        {items.map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => {
              playSound(item.done ? "toggle-off" : "toggle-on");
              setItems((prev) =>
                prev.map((x) => (x.id === item.id ? { ...x, done: !x.done } : x)),
              );
            }}
            className={cn(
              "dial-recessed flex cursor-pointer items-center justify-between gap-3 px-3 py-2 text-left text-xs transition",
              item.done && "opacity-75",
            )}
          >
            <span className="flex items-center gap-2.5">
              <span
                className={cn(
                  "flex h-4 w-4 shrink-0 items-center justify-center rounded-[3px] border",
                  item.done
                    ? "border-[var(--dial-success)] bg-[var(--dial-success)] text-white"
                    : "border-[var(--dial-border-strong)] bg-[var(--dial-surface)]",
                )}
              >
                {item.done && <CheckIcon size={11} />}
              </span>
              <span className={cn(item.done && "line-through text-[var(--dial-muted)]")}>
                {item.label}
              </span>
            </span>
            <span className="font-[family-name:var(--dial-font-mono)] text-[11px] text-[var(--dial-muted)]">
              {item.code}
            </span>
          </button>
        ))}
      </div>
    </div>
  );
}
