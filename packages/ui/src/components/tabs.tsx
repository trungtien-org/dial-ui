/**
 * @registry
 * name="tabs"
 * type="ui"
 * title="Tabs"
 * description="Hardware bank selector tabs built on @base-ui/react with active indicator and click audio."
 * dependencies="@base-ui/react"
 */

import * as React from "react";
import { Tabs as BaseTabs } from "@base-ui/react/tabs";
import { cn } from "../lib/cn";
import { useDial } from "../provider/DialProvider";

export const Tabs = React.forwardRef<
  HTMLDivElement,
  React.ComponentPropsWithoutRef<typeof BaseTabs.Root>
>(({ className, onValueChange, ...props }, ref) => {
  const { playSound } = useDial();

  return (
    <BaseTabs.Root
      ref={ref}
      onValueChange={(val, details) => {
        playSound("click");
        onValueChange?.(val, details);
      }}
      className={cn("flex flex-col gap-3", className)}
      {...props}
    />
  );
});
Tabs.displayName = "Tabs";

export const TabsList = React.forwardRef<
  HTMLDivElement,
  React.ComponentPropsWithoutRef<typeof BaseTabs.List>
>(({ className, ...props }, ref) => (
  <BaseTabs.List
    ref={ref}
    className={cn(
      "dial-recessed inline-flex flex-wrap items-center gap-1 p-1",
      className,
    )}
    {...props}
  />
));
TabsList.displayName = "TabsList";

export const TabsTrigger = React.forwardRef<
  HTMLButtonElement,
  React.ComponentPropsWithoutRef<typeof BaseTabs.Tab>
>(({ className, ...props }, ref) => (
  <BaseTabs.Tab
    ref={ref}
    className={cn(
      "inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-[var(--dial-radius-sm)] px-3 py-1.5 text-xs font-semibold tracking-wide text-[var(--dial-muted)] transition-[transform,opacity,background-color,border-color,color,box-shadow] select-none",
      "hover:text-[var(--dial-fg)]",
      "data-[selected]:bg-[var(--dial-surface-elevated)] data-[selected]:text-[var(--dial-fg)] data-[selected]:shadow-[var(--dial-shadow)] data-[selected]:border data-[selected]:border-[var(--dial-border-strong)]",
      "dial-focus-ring",
      className,
    )}
    {...props}
  />
));
TabsTrigger.displayName = "TabsTrigger";

export const TabsContent = React.forwardRef<
  HTMLDivElement,
  React.ComponentPropsWithoutRef<typeof BaseTabs.Panel>
>(({ className, ...props }, ref) => (
  <BaseTabs.Panel ref={ref} className={cn("focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--dial-accent)]", className)} {...props} />
));
TabsContent.displayName = "TabsContent";
