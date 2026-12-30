/**
 * @registry
 * name="code-block"
 * type="ui"
 * title="CodeBlock"
 * description="Instrument screen code display with language tag and one-click copy."
 */

import * as React from "react";
import { CheckIcon, CopyIcon } from "../icons/DialIcon";
import { cn } from "../lib/cn";
import { useDial } from "../provider/DialProvider";

export interface CodeBlockProps extends React.HTMLAttributes<HTMLDivElement> {
  code: string;
  language?: string;
  filename?: string;
}

export function CodeBlock({
  code,
  language = "tsx",
  filename,
  className,
  ...props
}: CodeBlockProps) {
  const [status, setStatus] = React.useState<"idle" | "copied" | "error">("idle");
  const timerRef = React.useRef<number | null>(null);
  const reqIdRef = React.useRef(0);
  const { playSound } = useDial();

  React.useEffect(() => {
    return () => {
      if (timerRef.current !== null && typeof window !== "undefined") {
        window.clearTimeout(timerRef.current);
      }
    };
  }, []);

  const handleCopy = async () => {
    playSound("click");
    const reqId = ++reqIdRef.current;
    if (timerRef.current !== null && typeof window !== "undefined") {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }
    try {
      if (typeof navigator === "undefined" || !navigator.clipboard?.writeText) {
        throw new Error("Clipboard unavailable");
      }
      await navigator.clipboard.writeText(code);
      if (reqId !== reqIdRef.current) return;
      setStatus("copied");
      if (typeof window !== "undefined") {
        timerRef.current = window.setTimeout(() => {
          if (reqId === reqIdRef.current) setStatus("idle");
        }, 1600);
      }
    } catch {
      if (reqId !== reqIdRef.current) return;
      setStatus("error");
    }
  };

  return (
    <div className={cn("dial-screen overflow-hidden", className)} {...props}>
      <div className="flex items-center justify-between gap-2 border-b border-white/10 px-3.5 py-2 text-[11px]">
        <div className="flex items-center gap-2">
          <span className="h-2 w-2 rounded-full bg-[var(--dial-screen-accent)]" />
          <span className="font-semibold uppercase tracking-widest opacity-80">
            {filename ?? language}
          </span>
        </div>
        <button
          type="button"
          onClick={() => void handleCopy()}
          className="inline-flex cursor-pointer items-center gap-1 rounded px-2 py-0.5 text-[11px] font-medium opacity-80 transition hover:bg-[var(--dial-screen-fg)]/10 hover:opacity-100"
        >
          {status === "copied" ? <CheckIcon size={12} /> : <CopyIcon size={12} />}
          <span>{status === "copied" ? "COPIED" : status === "error" ? "COPY FAILED" : "COPY"}</span>
        </button>
      </div>
      {status === "error" && (
        <div
          role="alert"
          className="border-b border-white/10 px-3.5 py-1 text-[11px] text-[var(--dial-warning)]"
        >
          Clipboard unavailable — select code below to copy manually or retry.
        </div>
      )}
      <pre className="dial-scrollbar overflow-x-auto whitespace-pre-wrap break-words p-4 text-xs leading-relaxed">
        <code>{code}</code>
      </pre>
    </div>
  );
}
