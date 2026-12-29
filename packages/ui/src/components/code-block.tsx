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
  const [copied, setCopied] = React.useState(false);
  const { playSound } = useDial();

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      playSound("click");
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1600);
    } catch {
      // Clipboard may be unavailable in non-secure contexts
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
          onClick={handleCopy}
          className="inline-flex cursor-pointer items-center gap-1 rounded px-2 py-0.5 text-[11px] font-medium opacity-80 transition hover:bg-[var(--dial-screen-fg)]/10 hover:opacity-100"
        >
          {copied ? <CheckIcon size={12} /> : <CopyIcon size={12} />}
          <span>{copied ? "COPIED" : "COPY"}</span>
        </button>
      </div>
      <pre className="dial-scrollbar overflow-x-auto whitespace-pre-wrap break-words p-4 text-xs leading-relaxed">
        <code>{code}</code>
      </pre>
    </div>
  );
}
