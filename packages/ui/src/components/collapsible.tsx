/**
 * @registry
 * name="collapsible"
 * type="ui"
 * title="Collapsible"
 * description="Instrument inspection hatch built on @base-ui/react."
 * dependencies="@base-ui/react"
 */

import * as React from "react";
import { Collapsible as BaseCollapsible } from "@base-ui/react/collapsible";
import { cn } from "../lib/cn";

export const Collapsible = BaseCollapsible.Root;
export const CollapsibleTrigger = BaseCollapsible.Trigger;

export const CollapsibleContent = React.forwardRef<
  HTMLDivElement,
  React.ComponentPropsWithoutRef<typeof BaseCollapsible.Panel>
>(({ className, children, ...props }, ref) => (
  <BaseCollapsible.Panel
    ref={ref}
    keepMounted
    className={cn("dial-fold", className)}
    {...props}
  >
    <div>
      <div className="pt-2">{children}</div>
    </div>
  </BaseCollapsible.Panel>
));
CollapsibleContent.displayName = "CollapsibleContent";
