/**
 * @registry
 * name="toast"
 * type="ui"
 * title="Toast"
 * description="Annunciator toast notification queue with tone LEDs and auto-dismiss."
 */

import * as React from "react";
import { CloseIcon } from "../icons/DialIcon";
import { cn } from "../lib/cn";
import { useDial } from "../provider/DialProvider";

export interface DialToastItem {
  id: string;
  title: string;
  description?: string;
  tone?: "info" | "success" | "warning" | "danger";
}

interface ToastContextValue {
  toasts: DialToastItem[];
  notify: (toast: Omit<DialToastItem, "id">, durationMs?: number) => string;
  dismiss: (id: string) => void;
}

const ToastContext = React.createContext<ToastContextValue | null>(null);

export function DialToastProvider({ children }: { children: React.ReactNode }) {
  const [toasts, setToasts] = React.useState<DialToastItem[]>([]);
  const { playSound } = useDial();

  const dismiss = React.useCallback((id: string) => {
    setToasts((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const notify = React.useCallback(
    (toast: Omit<DialToastItem, "id">, durationMs = 3600) => {
      const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      setToasts((prev) => [...prev.slice(-3), { ...toast, id }]);
      playSound("detent", toast.tone === "danger" ? 0.2 : 0.78);
      if (durationMs > 0 && typeof window !== "undefined") {
        window.setTimeout(() => dismiss(id), durationMs);
      }
      return id;
    },
    [dismiss, playSound],
  );

  return (
    <ToastContext.Provider value={{ toasts, notify, dismiss }}>
      {children}
      <DialToastViewport />
    </ToastContext.Provider>
  );
}

export function useDialToast(): ToastContextValue {
  const ctx = React.useContext(ToastContext);
  if (!ctx) {
    return {
      toasts: [],
      notify: () => "",
      dismiss: () => {},
    };
  }
  return ctx;
}

export function DialToastViewport() {
  const ctx = React.useContext(ToastContext);
  if (!ctx || ctx.toasts.length === 0) return null;

  return (
    <div
      aria-live="polite"
      className="fixed right-4 bottom-4 z-50 flex w-[min(92vw,360px)] flex-col gap-2"
    >
      {ctx.toasts.map((item) => {
        const barColor =
          item.tone === "success"
            ? "border-l-[var(--dial-success)]"
            : item.tone === "warning"
              ? "border-l-[var(--dial-warning)]"
              : item.tone === "danger"
                ? "border-l-[var(--dial-danger)]"
                : "border-l-[var(--dial-accent)]";

        return (
          <div
            key={item.id}
            className={cn(
              "dial-panel-elevated dial-toast-item flex items-start justify-between gap-3 border-l-4 px-4 py-3",
              barColor,
            )}
          >
            <div className="min-w-0">
              <div className="font-[family-name:var(--dial-font-mono)] text-xs font-semibold uppercase tracking-wide text-[var(--dial-fg)]">
                {item.title}
              </div>
              {item.description && (
                <p className="mt-0.5 text-xs text-[var(--dial-muted)] leading-relaxed">
                  {item.description}
                </p>
              )}
            </div>
            <button
              type="button"
              onClick={() => ctx.dismiss(item.id)}
              aria-label="Dismiss"
              className="inline-flex h-6 w-6 shrink-0 cursor-pointer items-center justify-center rounded text-[var(--dial-muted)] hover:text-[var(--dial-fg)]"
            >
              <CloseIcon size={14} />
            </button>
          </div>
        );
      })}
    </div>
  );
}
