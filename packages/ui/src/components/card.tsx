/**
 * @registry
 * name="card"
 * type="ui"
 * title="Card"
 * description="Anodized hardware instrument panel with optional rack mounting screws and speaker-grille accent strip."
 */

import * as React from "react";
import { cn } from "../lib/cn";

export interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Render subtle corner hex mounting screws (ideal for Eurorack / industrial panels) */
  screws?: boolean;
  /** Render a Rams-inspired perforated dot-matrix grille strip along the top edge */
  grille?: boolean;
  /** Elevated surface depth */
  elevated?: boolean;
}

export const Card = React.forwardRef<HTMLDivElement, CardProps>(
  ({ className, screws = false, grille = false, elevated = false, children, ...props }, ref) => (
    <div
      ref={ref}
      className={cn(
        "dial-card relative overflow-hidden",
        elevated ? "dial-panel-elevated" : "dial-panel",
        className,
      )}
      {...props}
    >
      {grille && (
        <div
          aria-hidden="true"
          className="dial-grille h-2.5 w-full border-b border-[var(--dial-border)] opacity-60"
        />
      )}
      {screws && (
        <>
          <span aria-hidden="true" className="pointer-events-none absolute top-2 left-2 h-2.5 w-2.5 rounded-full border border-[var(--dial-border-strong)] bg-[var(--dial-recessed)] shadow-[inset_0_1px_1px_rgba(0,0,0,0.28)]" />
          <span aria-hidden="true" className="pointer-events-none absolute top-2 right-2 h-2.5 w-2.5 rounded-full border border-[var(--dial-border-strong)] bg-[var(--dial-recessed)] shadow-[inset_0_1px_1px_rgba(0,0,0,0.28)]" />
          <span aria-hidden="true" className="pointer-events-none absolute bottom-2 left-2 h-2.5 w-2.5 rounded-full border border-[var(--dial-border-strong)] bg-[var(--dial-recessed)] shadow-[inset_0_1px_1px_rgba(0,0,0,0.28)]" />
          <span aria-hidden="true" className="pointer-events-none absolute bottom-2 right-2 h-2.5 w-2.5 rounded-full border border-[var(--dial-border-strong)] bg-[var(--dial-recessed)] shadow-[inset_0_1px_1px_rgba(0,0,0,0.28)]" />
        </>
      )}
      {children}
    </div>
  ),
);
Card.displayName = "Card";

export const CardHeader = React.forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>(
  ({ className, ...props }, ref) => (
    <div
      ref={ref}
      className={cn("flex flex-col gap-1.5 px-5 pt-5 pb-3", className)}
      {...props}
    />
  ),
);
CardHeader.displayName = "CardHeader";

export const CardTitle = React.forwardRef<HTMLHeadingElement, React.HTMLAttributes<HTMLHeadingElement>>(
  ({ className, ...props }, ref) => (
    <h3
      ref={ref}
      className={cn(
        "font-[family-name:var(--dial-font-display)] text-base font-semibold tracking-tight text-[var(--dial-fg)] leading-snug",
        className,
      )}
      {...props}
    />
  ),
);
CardTitle.displayName = "CardTitle";

export const CardDescription = React.forwardRef<
  HTMLParagraphElement,
  React.HTMLAttributes<HTMLParagraphElement>
>(({ className, ...props }, ref) => (
  <p
    ref={ref}
    className={cn("text-sm text-[var(--dial-muted)] leading-relaxed", className)}
    {...props}
  />
));
CardDescription.displayName = "CardDescription";

export const CardContent = React.forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>(
  ({ className, ...props }, ref) => (
    <div ref={ref} className={cn("px-5 pb-5", className)} {...props} />
  ),
);
CardContent.displayName = "CardContent";

export const CardFooter = React.forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>(
  ({ className, ...props }, ref) => (
    <div
      ref={ref}
      className={cn(
        "flex items-center justify-between gap-3 border-t border-[var(--dial-border)] bg-[var(--dial-recessed)]/45 px-5 py-3",
        className,
      )}
      {...props}
    />
  ),
);
CardFooter.displayName = "CardFooter";
