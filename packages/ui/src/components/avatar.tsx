/**
 * @registry
 * name="avatar"
 * type="ui"
 * title="Avatar"
 * description="Circular anodized bezel operator callsign avatar with optional online LED."
 */

import * as React from "react";
import { cn } from "../lib/cn";

export interface AvatarProps extends React.HTMLAttributes<HTMLDivElement> {
  src?: string;
  alt?: string;
  fallback: string;
  size?: "sm" | "md" | "lg";
  status?: "online" | "busy" | "offline";
}

export function Avatar({
  src,
  alt,
  fallback,
  size = "md",
  status,
  className,
  ...props
}: AvatarProps) {
  const [imgError, setImgError] = React.useState(false);

  const dims =
    size === "sm" ? "h-8 w-8 text-xs" : size === "lg" ? "h-12 w-12 text-base" : "h-10 w-10 text-sm";

  const statusColor =
    status === "online"
      ? "bg-[var(--dial-success)]"
      : status === "busy"
        ? "bg-[var(--dial-warning)]"
        : "bg-[var(--dial-muted)]";

  return (
    <div className={cn("relative inline-flex shrink-0", className)} {...props}>
      <div
        className={cn(
          "flex items-center justify-center overflow-hidden rounded-full border-2 border-[var(--dial-border-strong)] bg-[var(--dial-recessed)] font-[family-name:var(--dial-font-mono)] font-semibold text-[var(--dial-fg)] shadow-[var(--dial-shadow)]",
          dims,
        )}
      >
        {src && !imgError ? (
          <img
            src={src}
            alt={alt ?? fallback}
            onError={() => setImgError(true)}
            className="h-full w-full object-cover"
          />
        ) : (
          <span>{fallback.slice(0, 2).toUpperCase()}</span>
        )}
      </div>
      {status && (
        <span
          aria-label={status}
          className={cn(
            "absolute right-0 bottom-0 h-2.5 w-2.5 rounded-full border-2 border-[var(--dial-surface)]",
            statusColor,
          )}
        />
      )}
    </div>
  );
}
