/**
 * @registry
 * name="notification-center"
 * type="block"
 * title="NotificationCenter"
 * description="Centralized hardware annunciator inbox with All/Unread/Alert filters, mark-all-read action, and individual acknowledgement."
 * dependencies="clsx,tailwind-merge"
 */

import * as React from "react";
import { BellIcon, CheckIcon, CloseIcon } from "../icons/DialIcon";
import { cn } from "../lib/cn";
import { useDial } from "../provider/DialProvider";

export interface NotificationItem {
  id: string;
  title: string;
  detail: string;
  time: string;
  tone: "info" | "warning" | "success";
  read: boolean;
}

export interface NotificationCenterProps extends React.HTMLAttributes<HTMLDivElement> {
  initialItems?: NotificationItem[];
}

const DEFAULT_NOTIFICATIONS: NotificationItem[] = [
  { id: "n1", title: "Master Caution · Bus Thermal", detail: "Rack Bay 2 reached 48.5°C during stress sweep.", time: "2m ago", tone: "warning", read: false },
  { id: "n2", title: "Registry Build Verified", detail: "101 JSON endpoints & llms.txt synced cleanly.", time: "14m ago", tone: "success", read: false },
  { id: "n3", title: "Patch Preset Synced", detail: "Bank A-03 backed up to local controller memory.", time: "1h ago", tone: "info", read: true },
];

export function NotificationCenter({
  initialItems = DEFAULT_NOTIFICATIONS,
  className,
  ...props
}: NotificationCenterProps) {
  const { playSound } = useDial();
  const [items, setItems] = React.useState<NotificationItem[]>(initialItems);
  const [filter, setFilter] = React.useState<"all" | "unread" | "warning">("all");

  const unreadCount = items.filter((i) => !i.read).length;
  const visible = items.filter((i) => {
    if (filter === "unread") return !i.read;
    if (filter === "warning") return i.tone === "warning";
    return true;
  });

  return (
    <div className={cn("dial-panel flex flex-col gap-3 p-4", className)} {...props}>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <BellIcon size={15} className="text-[var(--dial-accent)]" />
          <span className="dial-etched">ANNUNCIATOR INBOX</span>
          {unreadCount > 0 && (
            <span className="dial-tabular rounded-full bg-[var(--dial-accent)] px-1.5 py-0.5 font-[family-name:var(--dial-font-mono)] text-[10px] font-bold text-[var(--dial-accent-fg)]">
              {unreadCount}
            </span>
          )}
        </div>

        <button
          type="button"
          onClick={() => {
            playSound("detent", 0.8);
            setItems((prev) => prev.map((i) => ({ ...i, read: true })));
          }}
          className="inline-flex cursor-pointer items-center gap-1 font-[family-name:var(--dial-font-mono)] text-[10px] font-semibold text-[var(--dial-accent)] hover:underline"
        >
          <CheckIcon size={12} /> ACK ALL
        </button>
      </div>

      <div className="dial-recessed inline-flex w-fit p-0.5">
        {(["all", "unread", "warning"] as const).map((f) => (
          <button
            key={f}
            type="button"
            onClick={() => {
              playSound("click");
              setFilter(f);
            }}
            className={cn(
              "cursor-pointer rounded-[var(--dial-radius-sm)] px-2.5 py-1 font-[family-name:var(--dial-font-mono)] text-[10px] font-semibold uppercase",
              filter === f
                ? "bg-[var(--dial-accent)] text-[var(--dial-accent-fg)]"
                : "text-[var(--dial-muted)] hover:text-[var(--dial-fg)]",
            )}
          >
            {f}
          </button>
        ))}
      </div>

      <div className="flex flex-col gap-2">
        {visible.length === 0 ? (
          <div className="dial-recessed py-6 text-center font-[family-name:var(--dial-font-mono)] text-xs text-[var(--dial-muted)]">
            ALL ALERTS ACKNOWLEDGED
          </div>
        ) : (
          visible.map((item) => (
            <div
              key={item.id}
              className={cn(
                "dial-recessed flex items-start justify-between gap-3 p-2.5 text-xs transition",
                !item.read && "border-[var(--dial-border-strong)] bg-[var(--dial-surface-elevated)]",
              )}
            >
              <div className="flex items-start gap-2.5">
                <span
                  className="mt-1 h-2 w-2 shrink-0 rounded-full"
                  style={{
                    backgroundColor:
                      item.tone === "warning"
                        ? "var(--dial-warning)"
                        : item.tone === "success"
                          ? "var(--dial-success)"
                          : "var(--dial-info)",
                  }}
                />
                <div>
                  <div className="font-semibold text-[var(--dial-fg)]">{item.title}</div>
                  <div className="mt-0.5 text-[11px] text-[var(--dial-muted)]">{item.detail}</div>
                  <div className="mt-1 font-[family-name:var(--dial-font-mono)] text-[10px] text-[var(--dial-muted)]">
                    {item.time}
                  </div>
                </div>
              </div>
              <button
                type="button"
                aria-label="Dismiss notification"
                onClick={() => {
                  playSound("click");
                  setItems((prev) => prev.filter((x) => x.id !== item.id));
                }}
                className="cursor-pointer rounded p-1 text-[var(--dial-muted)] hover:text-[var(--dial-fg)]"
              >
                <CloseIcon size={12} />
              </button>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
