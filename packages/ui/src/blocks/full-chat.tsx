/**
 * @registry
 * name="full-chat"
 * type="block"
 * title="FullChat"
 * description="Multi-channel hardware AI & Ops communications console with channel bank, live message dispatch, and simulated telemetry reply."
 * dependencies="clsx,tailwind-merge"
 */

import * as React from "react";
import { SendIcon } from "../icons/DialIcon";
import { cn } from "../lib/cn";
import { useDial } from "../provider/DialProvider";

export interface ChatMessage {
  id: string;
  sender: "operator" | "agent";
  author: string;
  time: string;
  text: string;
}

export interface FullChatProps extends React.HTMLAttributes<HTMLDivElement> {
  channels?: string[];
}

const INITIAL_BY_CHANNEL: Record<string, ChatMessage[]> = {
  "ops-core": [
    { id: "m1", sender: "agent", author: "DIAL-OPS", time: "14:12", text: "Telemetry bus nominal across all 5 hardware themes. Ready for command." },
    { id: "m2", sender: "operator", author: "YOU", time: "14:13", text: "Check oscilloscope phosphor beam latency on Eurorack dark." },
    { id: "m3", sender: "agent", author: "DIAL-OPS", time: "14:13", text: "Frame budget 4.2ms @ 60fps. Zero pixel artifacts detected." },
  ],
  "synth-lab": [
    { id: "s1", sender: "agent", author: "PATCH-AI", time: "13:58", text: "Suggested FM patch: Route LFO CV -> VCO FM (index 0.48), Filter LP24 @ 1.4kHz." },
  ],
  "deployments": [
    { id: "d1", sender: "agent", author: "CI-BOT", time: "14:04", text: "GitHub Pages build artifact verified: 101 registry items live." },
  ],
};

export function FullChat({
  channels = ["ops-core", "synth-lab", "deployments"],
  className,
  ...props
}: FullChatProps) {
  const { playSound } = useDial();
  const [activeChannel, setActiveChannel] = React.useState(channels[0] ?? "ops-core");
  const [store, setStore] = React.useState<Record<string, ChatMessage[]>>(INITIAL_BY_CHANNEL);
  const [draft, setDraft] = React.useState("");

  const messages = store[activeChannel] ?? [];

  const send = () => {
    const clean = draft.trim();
    if (!clean) return;
    playSound("detent", 0.78);
    const now = new Date();
    const stamp = `${String(now.getHours()).padStart(2, "0")}:${String(now.getMinutes()).padStart(2, "0")}`;
    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      sender: "operator",
      author: "YOU",
      time: stamp,
      text: clean,
    };
    const replyMsg: ChatMessage = {
      id: `a-${Date.now() + 1}`,
      sender: "agent",
      author: activeChannel === "synth-lab" ? "PATCH-AI" : "DIAL-OPS",
      time: stamp,
      text: `ACK [${activeChannel}]: Processed "${clean.slice(0, 48)}" — telemetry status NOMINAL.`,
    };
    setStore((prev) => ({
      ...prev,
      [activeChannel]: [...(prev[activeChannel] ?? []), userMsg, replyMsg],
    }));
    setDraft("");
  };

  return (
    <div
      className={cn("dial-panel grid overflow-hidden md:grid-cols-12", className)}
      {...props}
    >
      {/* Channel Sidebar */}
      <div className="border-b border-[var(--dial-border)] bg-[var(--dial-recessed)] p-3 md:col-span-4 md:border-r md:border-b-0">
        <div className="dial-etched mb-2">COMMS CHANNELS</div>
        <div className="flex flex-row gap-1.5 overflow-x-auto md:flex-col">
          {channels.map((ch) => (
            <button
              key={ch}
              type="button"
              onClick={() => {
                playSound("click");
                setActiveChannel(ch);
              }}
              className={cn(
                "flex shrink-0 cursor-pointer items-center justify-between rounded-[var(--dial-radius-sm)] px-2.5 py-1.5 font-[family-name:var(--dial-font-mono)] text-xs font-semibold transition",
                activeChannel === ch
                  ? "bg-[var(--dial-accent)] text-[var(--dial-accent-fg)]"
                  : "text-[var(--dial-fg)] hover:bg-[var(--dial-surface)]",
              )}
            >
              <span># {ch}</span>
              <span className="dial-tabular text-[11px] opacity-75">
                {(store[ch] ?? []).length}
              </span>
            </button>
          ))}
        </div>
      </div>

      {/* Transcript + Composer */}
      <div className="flex flex-col md:col-span-8">
        <div className="flex items-center justify-between border-b border-[var(--dial-border)] px-3.5 py-2">
          <span className="font-[family-name:var(--dial-font-mono)] text-xs font-bold text-[var(--dial-fg)]">
            CH // #{activeChannel}
          </span>
          <span className="dial-etched text-[11px] text-[var(--dial-success)]">LINK ACTIVE</span>
        </div>

        <div className="dial-scrollbar flex h-52 flex-col gap-2.5 overflow-y-auto p-3.5">
          {messages.map((m) => (
            <div
              key={m.id}
              className={cn(
                "max-w-[88%] rounded-[var(--dial-radius-sm)] px-3 py-2 text-xs leading-relaxed",
                m.sender === "operator"
                  ? "ml-auto bg-[var(--dial-accent)] text-[var(--dial-accent-fg)]"
                  : "dial-recessed text-[var(--dial-fg)]",
              )}
            >
              <div className="mb-0.5 flex items-center justify-between gap-3 font-[family-name:var(--dial-font-mono)] text-[11px] opacity-75">
                <span className="font-bold">{m.author}</span>
                <span className="dial-tabular">{m.time}</span>
              </div>
              <div>{m.text}</div>
            </div>
          ))}
        </div>

        <div className="flex items-center gap-2 border-t border-[var(--dial-border)] p-2.5">
          <input
            type="text"
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") send();
            }}
            placeholder={`Transmit to #${activeChannel}...`}
            className="dial-recessed h-9 flex-1 px-3 text-xs text-[var(--dial-fg)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--dial-accent)] placeholder:text-[var(--dial-muted)]"
          />
          <button
            type="button"
            onClick={send}
            className="dial-tactile dial-focus-ring inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-[var(--dial-radius-sm)] bg-[var(--dial-accent)] px-3 font-[family-name:var(--dial-font-mono)] text-xs font-bold text-[var(--dial-accent-fg)]"
          >
            <SendIcon size={13} /> TX
          </button>
        </div>
      </div>
    </div>
  );
}
