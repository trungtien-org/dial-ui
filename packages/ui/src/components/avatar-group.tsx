/**
 * @registry
 * name="avatar-group"
 * type="ui"
 * title="AvatarGroup"
 * description="Stacked operator and engineer callsign bezel group with concentric ring overlap and tabular +N overflow counter."
 * dependencies="clsx,tailwind-merge"
 */

import * as React from "react";
import { cn } from "../lib/cn";

export interface AvatarGroupMember {
  id: string;
  name: string;
  initials: string;
  role?: string;
  src?: string;
  status?: "online" | "busy" | "offline";
}

export interface AvatarGroupProps extends React.HTMLAttributes<HTMLDivElement> {
  members: readonly AvatarGroupMember[];
  /** Maximum visible avatars before collapsing into +N badge */
  max?: number;
  size?: "sm" | "md" | "lg";
  label?: string;
}

const SIZE_MAP = {
  sm: { box: "h-8 w-8 text-[11px] tracking-tight", overlap: "-space-x-1", dot: "h-2 w-2" },
  md: { box: "h-9 w-9 text-xs", overlap: "-space-x-1.5", dot: "h-2.5 w-2.5" },
  lg: { box: "h-11 w-11 text-sm", overlap: "-space-x-2", dot: "h-3 w-3" },
} as const;

export function AvatarGroup({
  members,
  max = 4,
  size = "md",
  label = "Active operators",
  className,
  ...props
}: AvatarGroupProps) {
  const safeMax = Math.max(1, max);
  const visible = members.slice(0, safeMax);
  const overflow = Math.max(0, members.length - visible.length);
  const dim = SIZE_MAP[size];

  return (
    <div
      role="group"
      aria-label={`${label} (${members.length})`}
      className={cn("inline-flex items-center", dim.overlap, className)}
      {...props}
    >
      {visible.map((member) => {
        const statusTone =
          member.status === "online"
            ? "bg-[var(--dial-success)]"
            : member.status === "busy"
              ? "bg-[var(--dial-warning)]"
              : member.status === "offline"
                ? "bg-[var(--dial-muted)]"
                : null;

        return (
          <span
            key={member.id}
            title={member.role ? `${member.name} — ${member.role}` : member.name}
            className="relative inline-flex shrink-0 hover:z-20"
          >
            <span
              className={cn(
                "inline-flex items-center justify-center overflow-hidden rounded-full border border-[var(--dial-border-strong)] bg-[var(--dial-surface-elevated)] font-[family-name:var(--dial-font-mono)] font-bold text-[var(--dial-fg)] ring-2 ring-[var(--dial-surface)] shadow-[var(--dial-shadow)]",
                dim.box,
              )}
            >
              {member.src ? (
                <img
                  src={member.src}
                  alt={member.name}
                  className="h-full w-full object-cover"
                />
              ) : (
                <span aria-label={member.name}>{member.initials.slice(0, 2).toUpperCase()}</span>
              )}
            </span>
            {statusTone && (
              <span
                aria-hidden="true"
                className={cn(
                  "absolute top-0 right-0 z-10 rounded-full border border-[var(--dial-surface)]",
                  dim.dot,
                  statusTone,
                )}
              />
            )}
          </span>
        );
      })}

      {overflow > 0 && (
        <span
          title={`+${overflow} more`}
          className={cn(
            "dial-tabular relative inline-flex shrink-0 items-center justify-center rounded-full border border-[var(--dial-border-strong)] bg-[var(--dial-recessed)] font-[family-name:var(--dial-font-mono)] font-bold text-[var(--dial-fg)] ring-2 ring-[var(--dial-surface)]",
            dim.box,
          )}
        >
          +{overflow}
        </span>
      )}
    </div>
  );
}
