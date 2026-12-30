/**
 * @registry
 * name="json-inspector"
 * type="ui"
 * title="JsonInspector"
 * description="Collapsible OLED telemetry JSON tree inspector with syntax-coded primitive types and one-click JSON path copy."
 * dependencies="clsx,tailwind-merge"
 */

import * as React from "react";
import { CheckIcon, ChevronDownIcon, ChevronRightIcon, CopyIcon } from "../icons/DialIcon";
import { cn } from "../lib/cn";
import { useDial } from "../provider/DialProvider";

export interface JsonInspectorProps extends React.HTMLAttributes<HTMLDivElement> {
  data: unknown;
  title?: string;
  defaultExpandDepth?: number;
}

function JsonNode({
  name,
  value,
  depth,
  defaultExpandDepth,
  path,
  onCopyPath,
}: {
  name?: string;
  value: unknown;
  depth: number;
  defaultExpandDepth: number;
  path: string;
  onCopyPath: (p: string) => void;
}) {
  const isObject = value !== null && typeof value === "object";
  const isArray = Array.isArray(value);
  const [expanded, setExpanded] = React.useState(depth < defaultExpandDepth);

  if (!isObject) {
    const colorClass =
      typeof value === "string"
        ? "text-[var(--dial-success)]"
        : typeof value === "number"
          ? "text-[var(--dial-screen-accent)]"
          : typeof value === "boolean"
            ? "text-[var(--dial-info)]"
            : "opacity-60";

    return (
      <div className="group flex items-center gap-1.5 py-0.5 pl-4 text-xs leading-5">
        {name !== undefined && <span className="opacity-75">"{name}":</span>}
        <span className={cn("font-semibold", colorClass)}>
          {typeof value === "string" ? `"${value}"` : String(value)}
        </span>
        <button
          type="button"
          title={`Copy path ${path}`}
          onClick={() => onCopyPath(path)}
          className="ml-auto cursor-pointer opacity-0 transition group-hover:opacity-75 hover:opacity-100"
        >
          <CopyIcon size={11} />
        </button>
      </div>
    );
  }

  const entries = Object.entries(value as Record<string, unknown>);

  return (
    <div className="text-xs leading-5">
      <button
        type="button"
        onClick={() => setExpanded((e) => !e)}
        className="flex w-full cursor-pointer items-center gap-1 rounded px-1 py-0.5 text-left hover:bg-[var(--dial-screen-fg)]/10"
      >
        {expanded ? <ChevronDownIcon size={12} /> : <ChevronRightIcon size={12} />}
        {name !== undefined && <span className="opacity-80">"{name}":</span>}
        <span className="opacity-60">
          {isArray ? `Array(${entries.length})` : `{${entries.length} keys}`}
        </span>
      </button>
      {expanded && (
        <div className="ml-3 border-l border-white/15 pl-2">
          {entries.map(([k, v]) => (
            <JsonNode
              key={k}
              name={isArray ? undefined : k}
              value={v}
              depth={depth + 1}
              defaultExpandDepth={defaultExpandDepth}
              path={isArray ? `${path}[${k}]` : path ? `${path}.${k}` : k}
              onCopyPath={onCopyPath}
            />
          ))}
        </div>
      )}
    </div>
  );
}

export function JsonInspector({
  data,
  title = "TELEMETRY PAYLOAD",
  defaultExpandDepth = 2,
  className,
  ...props
}: JsonInspectorProps) {
  const { playSound } = useDial();
  const [copyNotice, setCopyNotice] = React.useState<{
    kind: "copied" | "error";
    text: string;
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

  const handleCopyPath = async (p: string) => {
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
      await navigator.clipboard.writeText(p);
      if (reqId !== reqIdRef.current) return;
      setCopyNotice({ kind: "copied", text: p });
      if (typeof window !== "undefined") {
        timerRef.current = window.setTimeout(() => {
          if (reqId === reqIdRef.current) setCopyNotice(null);
        }, 1400);
      }
    } catch {
      if (reqId !== reqIdRef.current) return;
      setCopyNotice({ kind: "error", text: "Clipboard unavailable" });
    }
  };

  return (
    <div className={cn("dial-screen overflow-hidden", className)} {...props}>
      <div className="flex items-center justify-between border-b border-white/12 px-3 py-1.5 text-[11px] tracking-[0.1em] uppercase">
        <span className="opacity-75">{title}</span>
        {copyNotice &&
          (copyNotice.kind === "copied" ? (
            <span className="inline-flex items-center gap-1 text-[var(--dial-screen-accent)]">
              <CheckIcon size={11} /> {copyNotice.text}
            </span>
          ) : (
            <span role="alert" className="text-[var(--dial-warning)]">
              {copyNotice.text}
            </span>
          ))}
      </div>
      <div className="dial-scrollbar max-h-64 overflow-auto p-2.5">
        <JsonNode
          value={data}
          depth={0}
          defaultExpandDepth={defaultExpandDepth}
          path="$"
          onCopyPath={(p) => void handleCopyPath(p)}
        />
      </div>
    </div>
  );
}
