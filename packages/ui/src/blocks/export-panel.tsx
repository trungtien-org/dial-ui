/**
 * @registry
 * name="export-panel"
 * type="block"
 * title="ExportPanel"
 * description="Hardware configuration & token exporter supporting JSON, CSS variables, and TypeScript output with live OLED preview and copy/download."
 * dependencies="clsx,tailwind-merge"
 */

import * as React from "react";
import { CheckIcon, CopyIcon, DownloadIcon } from "../icons/DialIcon";
import { cn } from "../lib/cn";
import { useDial } from "../provider/DialProvider";

export interface ExportPanelProps extends React.HTMLAttributes<HTMLDivElement> {
  title?: string;
}

type ExportFormat = "json" | "css" | "ts";

export function ExportPanel({
  title = "CONFIG EXPORTER",
  className,
  ...props
}: ExportPanelProps) {
  const { theme, mode, playSound } = useDial();
  const [format, setFormat] = React.useState<ExportFormat>("json");
  const [copyStatus, setCopyStatus] = React.useState<"idle" | "copied" | "error">("idle");
  const [exportNotice, setExportNotice] = React.useState<string | null>(null);
  const timerRef = React.useRef<number | null>(null);
  const reqIdRef = React.useRef(0);

  React.useEffect(() => {
    return () => {
      if (timerRef.current !== null && typeof window !== "undefined") {
        window.clearTimeout(timerRef.current);
      }
    };
  }, []);

  const snippet = React.useMemo(() => {
    if (format === "css") {
      return `[data-dial-theme="${theme}"][data-dial-mode="${mode}"] {\n  --dial-feel: crisp;\n  --dial-density: comfortable;\n}`;
    }
    if (format === "ts") {
      return `export const dialConfig = {\n  theme: "${theme}",\n  mode: "${mode}",\n  sound: true,\n} as const;`;
    }
    return JSON.stringify({ theme, mode, density: "comfortable", sound: true }, null, 2);
  }, [format, theme, mode]);

  const copy = async () => {
    playSound("click");
    const reqId = ++reqIdRef.current;
    if (timerRef.current !== null && typeof window !== "undefined") {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }
    try {
      if (typeof navigator === "undefined" || !navigator.clipboard?.writeText) {
        throw new Error("Clipboard API unavailable");
      }
      await navigator.clipboard.writeText(snippet);
      if (reqId !== reqIdRef.current) return;
      setCopyStatus("copied");
      setExportNotice(`Copied ${snippet.length} chars (${format.toUpperCase()})`);
      if (typeof window !== "undefined") {
        timerRef.current = window.setTimeout(() => {
          if (reqId === reqIdRef.current) setCopyStatus("idle");
        }, 1600);
      }
    } catch {
      if (reqId !== reqIdRef.current) return;
      setCopyStatus("error");
      setExportNotice("Clipboard write unavailable — select snippet to copy manually or retry");
    }
  };

  const download = () => {
    playSound("toggle-on");
    try {
      const filename = `dial-ui-${theme}.${format}`;
      const blob = new Blob([snippet], { type: "text/plain;charset=utf-8" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = filename;
      a.click();
      URL.revokeObjectURL(url);
      setExportNotice(`Exported ${filename} (${blob.size} B)`);
    } catch {
      setExportNotice("File export unavailable in this environment");
    }
  };

  return (
    <div className={cn("dial-panel flex flex-col gap-3 p-4", className)} {...props}>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="dial-etched">{title}</span>
        <div className="dial-recessed inline-flex p-0.5">
          {(["json", "css", "ts"] as const).map((fmt) => (
            <button
              key={fmt}
              type="button"
              onClick={() => {
                playSound("detent", 0.55);
                setFormat(fmt);
              }}
              className={cn(
                "cursor-pointer rounded-[var(--dial-radius-sm)] px-2.5 py-1 font-[family-name:var(--dial-font-mono)] text-[11px] font-semibold uppercase",
                format === fmt
                  ? "bg-[var(--dial-accent)] text-[var(--dial-accent-fg)]"
                  : "text-[var(--dial-muted)]",
              )}
            >
              {fmt}
            </button>
          ))}
        </div>
      </div>

      <pre className="dial-screen overflow-x-auto p-3 text-xs leading-relaxed">
        <code>{snippet}</code>
      </pre>

      <div className="flex flex-wrap items-center justify-between gap-2">
        <span
          role="status"
          className="font-[family-name:var(--dial-font-mono)] text-[11px] text-[var(--dial-muted)]"
        >
          {exportNotice ?? `${format.toUpperCase()} · ${snippet.length} B`}
        </span>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => void copy()}
            className="dial-tactile dial-focus-ring inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-[var(--dial-radius-sm)] border border-[var(--dial-border-strong)] bg-[var(--dial-surface-elevated)] px-3 font-[family-name:var(--dial-font-mono)] text-[11px] font-semibold text-[var(--dial-fg)]"
          >
            {copyStatus === "copied" ? <CheckIcon size={13} /> : <CopyIcon size={13} />}
            {copyStatus === "copied" ? "COPIED" : copyStatus === "error" ? "COPY FAILED" : "COPY"}
          </button>
          <button
            type="button"
            onClick={download}
            className="dial-tactile dial-focus-ring inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-[var(--dial-radius-sm)] bg-[var(--dial-accent)] px-3 font-[family-name:var(--dial-font-mono)] text-[11px] font-bold text-[var(--dial-accent-fg)]"
          >
            <DownloadIcon size={13} /> EXPORT
          </button>
        </div>
      </div>
    </div>
  );
}
