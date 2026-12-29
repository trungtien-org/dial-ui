/**
 * @registry
 * name="carousel"
 * type="ui"
 * title="Carousel"
 * description="Tactile rack-bay slide carousel with hardware prev/next push buttons, LED index indicators, and keyboard navigation."
 * dependencies="clsx,tailwind-merge"
 */

import * as React from "react";
import { ChevronLeftIcon, ChevronRightIcon } from "../icons/DialIcon";
import { cn } from "../lib/cn";
import { useDial } from "../provider/DialProvider";

export interface CarouselSlide {
  id: string;
  title?: string;
  subtitle?: string;
  content: React.ReactNode;
}

export interface CarouselProps extends React.HTMLAttributes<HTMLDivElement> {
  slides: CarouselSlide[];
  defaultIndex?: number;
  loop?: boolean;
}

export function Carousel({
  slides,
  defaultIndex = 0,
  loop = true,
  className,
  ...props
}: CarouselProps) {
  const { playSound } = useDial();
  const [index, setIndex] = React.useState(Math.min(defaultIndex, Math.max(0, slides.length - 1)));

  const go = (nextIdx: number) => {
    if (slides.length === 0) return;
    let target = nextIdx;
    if (loop) {
      target = (nextIdx + slides.length) % slides.length;
    } else {
      target = Math.max(0, Math.min(slides.length - 1, nextIdx));
    }
    if (target !== index) {
      playSound("detent", target / Math.max(1, slides.length - 1));
      setIndex(target);
    }
  };

  const active = slides[index];

  return (
    <div
      role="region"
      aria-roledescription="carousel"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === "ArrowLeft") go(index - 1);
        if (e.key === "ArrowRight") go(index + 1);
      }}
      className={cn("dial-panel dial-focus-ring flex flex-col gap-3 p-4", className)}
      {...props}
    >
      <div className="flex items-center justify-between gap-2 border-b border-[var(--dial-border)] pb-2.5">
        <div className="min-w-0">
          <div className="dial-etched">
            BANK {String(index + 1).padStart(2, "0")} / {String(slides.length).padStart(2, "0")}
          </div>
          {active?.title && (
            <div className="truncate font-[family-name:var(--dial-font-display)] text-sm font-semibold text-[var(--dial-fg)]">
              {active.title}
            </div>
          )}
        </div>
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            aria-label="Previous slide"
            onClick={() => go(index - 1)}
            disabled={!loop && index === 0}
            className="dial-tactile dial-focus-ring inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-[var(--dial-radius-sm)] border border-[var(--dial-border-strong)] bg-[var(--dial-surface-elevated)] text-[var(--dial-fg)] disabled:opacity-40"
          >
            <ChevronLeftIcon size={15} />
          </button>
          <button
            type="button"
            aria-label="Next slide"
            onClick={() => go(index + 1)}
            disabled={!loop && index === slides.length - 1}
            className="dial-tactile dial-focus-ring inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-[var(--dial-radius-sm)] border border-[var(--dial-border-strong)] bg-[var(--dial-surface-elevated)] text-[var(--dial-fg)] disabled:opacity-40"
          >
            <ChevronRightIcon size={15} />
          </button>
        </div>
      </div>

      <div className="dial-recessed min-h-[110px] p-4">
        {active?.content}
        {active?.subtitle && (
          <p className="mt-2 text-xs text-[var(--dial-muted)]">{active.subtitle}</p>
        )}
      </div>

      {/* LED Position Bank */}
      <div className="flex items-center justify-center gap-2">
        {slides.map((s, i) => (
          <button
            key={s.id}
            type="button"
            aria-label={`Go to slide ${i + 1}`}
            aria-current={i === index}
            onClick={() => go(i)}
            className={cn(
              "h-2 cursor-pointer rounded-full transition-[transform,opacity,background-color,border-color,color,box-shadow]",
              i === index
                ? "w-6 bg-[var(--dial-accent)] shadow-[0_0_8px_var(--dial-accent)]"
                : "w-2 bg-[var(--dial-border-strong)] hover:bg-[var(--dial-muted)]",
            )}
          />
        ))}
      </div>
    </div>
  );
}
