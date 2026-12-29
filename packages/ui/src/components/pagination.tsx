/**
 * @registry
 * name="pagination"
 * type="ui"
 * title="Pagination"
 * description="Calibrated hardware page bank selector with tactile prev/next keys, smart ellipsis, and tabular bank counter."
 * dependencies="clsx,tailwind-merge"
 */

import { ChevronLeftIcon, ChevronRightIcon } from "../icons/DialIcon";
import { cn } from "../lib/cn";
import { useDial } from "../provider/DialProvider";

export interface PaginationProps {
  page: number;
  totalPages: number;
  onPageChange: (page: number) => void;
  className?: string;
}

function buildRange(page: number, total: number): Array<number | "ellipsis"> {
  if (total <= 7) return Array.from({ length: total }, (_, i) => i + 1);
  const items: Array<number | "ellipsis"> = [1];
  if (page > 3) items.push("ellipsis");
  const start = Math.max(2, page - 1);
  const end = Math.min(total - 1, page + 1);
  for (let i = start; i <= end; i++) items.push(i);
  if (page < total - 2) items.push("ellipsis");
  items.push(total);
  return items;
}

export function Pagination({ page, totalPages, onPageChange, className }: PaginationProps) {
  const { playSound } = useDial();
  const range = buildRange(page, Math.max(1, totalPages));

  const go = (next: number) => {
    const clamped = Math.max(1, Math.min(totalPages, next));
    if (clamped === page) return;
    playSound("detent", clamped / Math.max(1, totalPages));
    onPageChange(clamped);
  };

  return (
    <nav aria-label="Pagination" className={cn("inline-flex items-center gap-1.5", className)}>
      <button
        type="button"
        aria-label="Previous page"
        disabled={page <= 1}
        onClick={() => go(page - 1)}
        data-variant="secondary"
        className="dial-btn dial-tactile dial-focus-ring inline-flex h-8 w-8 cursor-pointer items-center justify-center border border-[var(--dial-border-strong)] bg-[var(--dial-surface-elevated)] text-[var(--dial-fg)] disabled:opacity-40"
      >
        <ChevronLeftIcon size={14} />
      </button>

      {range.map((item, idx) =>
        item === "ellipsis" ? (
          <span
            key={`e-${idx}`}
            className="px-1.5 font-[family-name:var(--dial-font-mono)] text-xs text-[var(--dial-muted)]"
          >
            ···
          </span>
        ) : (
          <button
            key={item}
            type="button"
            aria-current={item === page ? "page" : undefined}
            data-variant={item === page ? "primary" : "secondary"}
            onClick={() => go(item)}
            className={cn(
              "dial-btn dial-tactile dial-focus-ring dial-tabular inline-flex h-8 min-w-[32px] cursor-pointer items-center justify-center border px-2 font-[family-name:var(--dial-font-mono)] text-xs font-semibold",
              item === page
                ? "border-[var(--dial-accent)] bg-[var(--dial-accent)] text-[var(--dial-accent-fg)]"
                : "border-[var(--dial-border)] bg-[var(--dial-surface)] text-[var(--dial-fg)] hover:border-[var(--dial-border-strong)]",
            )}
          >
            {item}
          </button>
        ),
      )}

      <button
        type="button"
        aria-label="Next page"
        disabled={page >= totalPages}
        onClick={() => go(page + 1)}
        data-variant="secondary"
        className="dial-btn dial-tactile dial-focus-ring inline-flex h-8 w-8 cursor-pointer items-center justify-center border border-[var(--dial-border-strong)] bg-[var(--dial-surface-elevated)] text-[var(--dial-fg)] disabled:opacity-40"
      >
        <ChevronRightIcon size={14} />
      </button>
    </nav>
  );
}
