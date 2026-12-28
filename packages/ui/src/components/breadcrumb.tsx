/**
 * @registry
 * name="breadcrumb"
 * type="ui"
 * title="Breadcrumb"
 * description="Machined faceplate path indicator with technical chevron separators and active node highlight."
 * dependencies="clsx,tailwind-merge"
 */

import * as React from "react";
import { ChevronRightIcon } from "../icons/DialIcon";
import { cn } from "../lib/cn";

export const Breadcrumb = React.forwardRef<HTMLElement, React.ComponentPropsWithoutRef<"nav">>(
  ({ className, ...props }, ref) => (
    <nav ref={ref} aria-label="Breadcrumb" className={cn("w-full", className)} {...props} />
  ),
);
Breadcrumb.displayName = "Breadcrumb";

export const BreadcrumbList = React.forwardRef<
  HTMLOListElement,
  React.OlHTMLAttributes<HTMLOListElement>
>(({ className, ...props }, ref) => (
  <ol
    ref={ref}
    className={cn(
      "flex flex-wrap items-center gap-1.5 font-[family-name:var(--dial-font-mono)] text-xs text-[var(--dial-muted)]",
      className,
    )}
    {...props}
  />
));
BreadcrumbList.displayName = "BreadcrumbList";

export const BreadcrumbItem = React.forwardRef<
  HTMLLIElement,
  React.LiHTMLAttributes<HTMLLIElement>
>(({ className, ...props }, ref) => (
  <li ref={ref} className={cn("inline-flex items-center gap-1.5", className)} {...props} />
));
BreadcrumbItem.displayName = "BreadcrumbItem";

export const BreadcrumbLink = React.forwardRef<
  HTMLAnchorElement,
  React.AnchorHTMLAttributes<HTMLAnchorElement>
>(({ className, ...props }, ref) => (
  <a
    ref={ref}
    className={cn(
      "dial-focus-ring rounded-[var(--dial-radius-sm)] px-1 py-0.5 transition-colors hover:bg-[var(--dial-recessed)] hover:text-[var(--dial-fg)]",
      className,
    )}
    {...props}
  />
));
BreadcrumbLink.displayName = "BreadcrumbLink";

export const BreadcrumbPage = React.forwardRef<
  HTMLSpanElement,
  React.HTMLAttributes<HTMLSpanElement>
>(({ className, ...props }, ref) => (
  <span
    ref={ref}
    role="link"
    aria-disabled="true"
    aria-current="page"
    className={cn(
      "rounded-[var(--dial-radius-sm)] bg-[var(--dial-recessed)] px-2 py-0.5 font-semibold text-[var(--dial-fg)]",
      className,
    )}
    {...props}
  />
));
BreadcrumbPage.displayName = "BreadcrumbPage";

export function BreadcrumbSeparator({
  children,
  className,
  ...props
}: React.LiHTMLAttributes<HTMLLIElement>) {
  return (
    <li
      role="presentation"
      aria-hidden="true"
      className={cn("text-[var(--dial-border-strong)]", className)}
      {...props}
    >
      {children ?? <ChevronRightIcon size={13} />}
    </li>
  );
}
