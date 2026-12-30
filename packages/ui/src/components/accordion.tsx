/**
 * @registry
 * name="accordion"
 * type="ui"
 * title="Accordion"
 * description="Collapsible instrument bay drawer powered by @base-ui/react."
 * dependencies="@base-ui/react"
 */

import * as React from "react";
import { Accordion as BaseAccordion } from "@base-ui/react/accordion";
import { ChevronDownIcon } from "../icons/DialIcon";
import { cn } from "../lib/cn";

export const Accordion = React.forwardRef<
  HTMLDivElement,
  React.ComponentPropsWithoutRef<typeof BaseAccordion.Root>
>(({ className, ...props }, ref) => (
  <BaseAccordion.Root
    ref={ref}
    className={cn("dial-panel divide-y divide-[var(--dial-border)] overflow-hidden", className)}
    {...props}
  />
));
Accordion.displayName = "Accordion";

export const AccordionItem = BaseAccordion.Item;

export const AccordionTrigger = React.forwardRef<
  HTMLButtonElement,
  React.ComponentPropsWithoutRef<typeof BaseAccordion.Trigger>
>(({ className, children, ...props }, ref) => (
  <BaseAccordion.Header className="flex">
    <BaseAccordion.Trigger
      ref={ref}
      className={cn(
        "group flex flex-1 cursor-pointer items-center justify-between gap-3 px-4 py-3 text-left text-sm font-semibold text-[var(--dial-fg)] transition-colors hover:bg-[var(--dial-recessed)]/50 dial-focus-ring",
        className,
      )}
      {...props}
    >
      <span>{children}</span>
      <ChevronDownIcon
        size={16}
        className="text-[var(--dial-muted)] transition-transform duration-200 group-data-[panel-open]:rotate-180"
      />
    </BaseAccordion.Trigger>
  </BaseAccordion.Header>
));
AccordionTrigger.displayName = "AccordionTrigger";

export const AccordionContent = React.forwardRef<
  HTMLDivElement,
  React.ComponentPropsWithoutRef<typeof BaseAccordion.Panel>
>(({ className, children, ...props }, ref) => (
  <BaseAccordion.Panel
    ref={ref}
    keepMounted
    className={cn("dial-fold text-sm text-[var(--dial-muted)] leading-relaxed", className)}
    {...props}
  >
    <div>
      <div className="px-4 pb-4 pt-1">{children}</div>
    </div>
  </BaseAccordion.Panel>
));
AccordionContent.displayName = "AccordionContent";
