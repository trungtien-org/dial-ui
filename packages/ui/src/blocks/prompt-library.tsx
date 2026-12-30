/**
 * @registry
 * name="prompt-library"
 * type="block"
 * title="PromptLibrary"
 * description="Hardware cartridge-style AI prompt bank with live category filter, search, and one-click copy or dispatch."
 * dependencies="clsx,tailwind-merge"
 */

import * as React from "react";
import { CheckIcon, CopyIcon, SearchIcon } from "../icons/DialIcon";
import { cn } from "../lib/cn";
import { useDial } from "../provider/DialProvider";

export interface PromptTemplateItem {
  id: string;
  code: string;
  title: string;
  category: "architecture" | "dsp" | "qa";
  prompt: string;
}

export interface PromptLibraryProps extends React.HTMLAttributes<HTMLDivElement> {
  prompts?: PromptTemplateItem[];
  onLoadPrompt?: (prompt: PromptTemplateItem) => void;
}

const DEFAULT_PROMPTS: PromptTemplateItem[] = [
  {
    id: "p1",
    code: "CART-01",
    title: "Audit 5-Era Contrast & Tokens",
    category: "qa",
    prompt: "Verify WCAG AA contrast across rams, field, eurorack, avionics, and oscilloscope in both light and dark modes.",
  },
  {
    id: "p2",
    code: "CART-02",
    title: "Synthesize Analog Detent Envelope",
    category: "dsp",
    prompt: "Design a 15ms bandpass-filtered white-noise transient paired with a 180Hz damped sine body resonance.",
  },
  {
    id: "p3",
    code: "CART-03",
    title: "Scaffold @registry Hardware Block",
    category: "architecture",
    prompt: "Create a zero-pixel React 19 + Tailwind v4 tactile hardware block with full keyboard ARIA semantics and @registry JSDoc pragma.",
  },
];

export function PromptLibrary({
  prompts = DEFAULT_PROMPTS,
  onLoadPrompt,
  className,
  ...props
}: PromptLibraryProps) {
  const { playSound } = useDial();
  const [query, setQuery] = React.useState("");
  const [copyState, setCopyState] = React.useState<{
    id: string;
    kind: "copied" | "error";
  } | null>(null);
  const timerRef = React.useRef<number | null>(null);
  const reqIdRef = React.useRef(0);

  React.useEffect(() => {
    return () => {
      if (timerRef.current !== null && typeof window !== "undefined") {
        window.clearTimeout(timerRef.current);
      }
    };
  }, []);

  const handleCopyPrompt = async (item: PromptTemplateItem) => {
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
      await navigator.clipboard.writeText(item.prompt);
      if (reqId !== reqIdRef.current) return;
      setCopyState({ id: item.id, kind: "copied" });
      onLoadPrompt?.(item);
      if (typeof window !== "undefined") {
        timerRef.current = window.setTimeout(() => {
          if (reqId === reqIdRef.current) setCopyState(null);
        }, 1300);
      }
    } catch {
      if (reqId !== reqIdRef.current) return;
      setCopyState({ id: item.id, kind: "error" });
    }
  };

  const filtered = React.useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return prompts;
    return prompts.filter((p) =>
      `${p.title} ${p.code} ${p.category} ${p.prompt}`.toLowerCase().includes(q),
    );
  }, [prompts, query]);

  return (
    <div className={cn("dial-panel flex flex-col gap-3 p-4", className)} {...props}>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="dial-etched">PROMPT CARTRIDGE BANK</span>
        <div className="dial-recessed flex h-8 items-center gap-2 px-2.5">
          <SearchIcon size={13} className="text-[var(--dial-muted)]" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search cartridges..."
            className="w-40 bg-transparent text-xs text-[var(--dial-fg)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--dial-accent)] placeholder:text-[var(--dial-muted)]"
          />
        </div>
      </div>

      <div className="grid gap-2.5 sm:grid-cols-3">
        {filtered.map((item) => (
          <div key={item.id} className="dial-recessed flex flex-col justify-between gap-2.5 p-3">
            <div>
              <div className="flex items-center justify-between gap-2">
                <span className="font-[family-name:var(--dial-font-mono)] text-[11px] font-bold text-[var(--dial-accent)]">
                  {item.code}
                </span>
                <span className="rounded bg-[var(--dial-surface)] px-1.5 py-0.5 font-[family-name:var(--dial-font-mono)] text-[11px] uppercase text-[var(--dial-muted)]">
                  {item.category}
                </span>
              </div>
              <div className="mt-1 text-xs font-semibold text-[var(--dial-fg)]">{item.title}</div>
              <p className="mt-1 text-[11px] text-[var(--dial-muted)] leading-relaxed">
                {item.prompt}
              </p>
            </div>

            <div className="flex flex-col items-end gap-1">
              <button
                type="button"
                onClick={() => void handleCopyPrompt(item)}
                className="dial-tactile inline-flex cursor-pointer items-center gap-1 rounded-[var(--dial-radius-sm)] border border-[var(--dial-border-strong)] bg-[var(--dial-surface-elevated)] px-2 py-1 font-[family-name:var(--dial-font-mono)] text-[11px] font-bold text-[var(--dial-fg)] hover:border-[var(--dial-accent)]"
              >
                {copyState?.id === item.id && copyState.kind === "copied" ? (
                  <CheckIcon size={11} />
                ) : (
                  <CopyIcon size={11} />
                )}
                {copyState?.id === item.id && copyState.kind === "copied"
                  ? "COPIED"
                  : copyState?.id === item.id && copyState.kind === "error"
                    ? "RETRY"
                    : "COPY"}
              </button>
              {copyState?.id === item.id && copyState.kind === "error" && (
                <span
                  role="alert"
                  className="font-[family-name:var(--dial-font-mono)] text-[11px] text-[var(--dial-danger)]"
                >
                  Clipboard unavailable — select text manually.
                </span>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
