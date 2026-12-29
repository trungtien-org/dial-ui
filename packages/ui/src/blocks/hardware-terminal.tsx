/**
 * @registry
 * name="hardware-terminal"
 * type="block"
 * title="HardwareTerminal"
 * description="Interactive OLED/phosphor instrument CLI terminal supporting real commands (help, status, theme, ping, ls, clear) and ArrowUp/Down history."
 * dependencies="clsx,tailwind-merge"
 */

import * as React from "react";
import { TerminalIcon } from "../icons/DialIcon";
import { cn } from "../lib/cn";
import { useDial } from "../provider/DialProvider";

export interface HardwareTerminalProps extends React.HTMLAttributes<HTMLDivElement> {
  promptLabel?: string;
}

interface TermLine {
  id: string;
  kind: "cmd" | "out" | "accent";
  text: string;
}

export function HardwareTerminal({
  promptLabel = "dial@bench:~$",
  className,
  ...props
}: HardwareTerminalProps) {
  const { theme, mode, playSound } = useDial();
  const [input, setInput] = React.useState("");
  const [history, setHistory] = React.useState<string[]>([]);
  const [histIdx, setHistIdx] = React.useState(-1);
  const [lines, setLines] = React.useState<TermLine[]>([
    { id: "init-1", kind: "accent", text: "DIAL-UI INSTRUMENT CONSOLE v2.0 · TYPE 'help' FOR COMMANDS" },
    { id: "init-2", kind: "out", text: "BUS SYNC: 48.0kHz · AUDIO ENGINE: PROCEDURAL WEB AUDIO" },
  ]);

  const exec = (raw: string) => {
    const cmd = raw.trim();
    if (!cmd) return;
    playSound("detent", 0.7);
    setHistory((h) => [cmd, ...h]);
    setHistIdx(-1);

    const lower = cmd.toLowerCase();
    if (lower === "clear") {
      setLines([]);
      setInput("");
      return;
    }

    let response = `Unknown command '${cmd}'. Try: help, status, theme, ping, ls, clear`;
    if (lower === "help") {
      response = "Commands: help · status · theme · ping · ls · clear";
    } else if (lower === "status") {
      response = `NOMINAL · theme=${theme} · mode=${mode} · registry=101 items`;
    } else if (lower === "theme") {
      response = `Active chassis: data-dial-theme="${theme}" data-dial-mode="${mode}"`;
    } else if (lower === "ping") {
      response = "PONG from dsp-core-01: rtt=1.14ms jitter=0.04ms";
    } else if (lower === "ls") {
      response = "rotary-knob.tsx  detent-fader.tsx  oscilloscope-canvas.tsx  patch-cable-board.tsx";
    }

    setLines((prev) => [
      ...prev,
      { id: `c-${Date.now()}`, kind: "cmd", text: `${promptLabel} ${cmd}` },
      { id: `o-${Date.now() + 1}`, kind: "out", text: response },
    ]);
    setInput("");
  };

  return (
    <div className={cn("dial-screen flex flex-col overflow-hidden", className)} {...props}>
      <div className="flex items-center justify-between border-b border-white/12 px-3 py-1.5 text-[11px] tracking-[0.08em] uppercase">
        <span className="inline-flex items-center gap-1.5 font-semibold">
          <TerminalIcon size={12} /> SERIAL TTY0
        </span>
        <span className="opacity-65">115200 BAUD</span>
      </div>

      <div className="dial-scrollbar flex h-44 flex-col gap-1 overflow-y-auto p-3 text-xs leading-relaxed">
        {lines.map((line) => (
          <div
            key={line.id}
            className={cn(
              line.kind === "accent"
                ? "font-bold text-[var(--dial-screen-accent)]"
                : line.kind === "cmd"
                  ? "opacity-95"
                  : "opacity-75",
            )}
          >
            {line.text}
          </div>
        ))}
      </div>

      <div className="flex items-center gap-2 border-t border-white/12 px-3 py-2 text-xs">
        <span className="shrink-0 font-bold text-[var(--dial-screen-accent)]">{promptLabel}</span>
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              exec(input);
            } else if (e.key === "ArrowUp" && history.length > 0) {
              e.preventDefault();
              const next = Math.min(history.length - 1, histIdx + 1);
              setHistIdx(next);
              setInput(history[next] ?? "");
            } else if (e.key === "ArrowDown") {
              e.preventDefault();
              const next = histIdx - 1;
              setHistIdx(next);
              setInput(next < 0 ? "" : (history[next] ?? ""));
            }
          }}
          placeholder="help | status | ping | ls"
          className="w-full bg-transparent text-[var(--dial-screen-fg)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--dial-accent)] placeholder:text-white/35"
        />
      </div>
    </div>
  );
}
