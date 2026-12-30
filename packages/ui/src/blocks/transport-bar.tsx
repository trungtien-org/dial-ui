/**
 * @registry
 * name="transport-bar"
 * type="block"
 * title="TransportBar"
 * description="Standalone DAW and hardware sequencer transport bar with Rewind, Stop, Play/Pause, Record, Loop, Metronome, live tabular timecode, BPM stepper, and Tap Tempo."
 */

import * as React from "react";
import {
  MinusIcon,
  PauseIcon,
  PlayIcon,
  PlusIcon,
  RecordIcon,
  RefreshIcon,
  SkipBackIcon,
  StopIcon,
} from "../icons/DialIcon";
import { cn } from "../lib/cn";
import { clamp } from "../lib/physics";
import { useDial } from "../provider/DialProvider";

export interface TransportBarProps {
  /** Controlled playing state */
  playing?: boolean;
  defaultPlaying?: boolean;
  onPlayingChange?: (playing: boolean) => void;
  /** Controlled recording state */
  recording?: boolean;
  defaultRecording?: boolean;
  onRecordingChange?: (recording: boolean) => void;
  /** Loop toggle */
  loop?: boolean;
  defaultLoop?: boolean;
  onLoopChange?: (loop: boolean) => void;
  /** Metronome click toggle */
  metronome?: boolean;
  defaultMetronome?: boolean;
  onMetronomeChange?: (enabled: boolean) => void;
  /** Tempo in BPM (40..240) */
  bpm?: number;
  defaultBpm?: number;
  onBpmChange?: (bpm: number) => void;
  /** Time signature label (e.g. "4/4") */
  timeSignature?: string;
  /** Callback when Return-to-Zero / Rewind is pressed */
  onRewind?: () => void;
  /** Disable controls */
  disabled?: boolean;
  className?: string;
}

function formatTimecode(totalBeats: number): string {
  const bar = Math.floor(totalBeats / 4) + 1;
  const beat = (Math.floor(totalBeats) % 4) + 1;
  const sub = Math.floor((totalBeats % 1) * 4) * 25;
  return `${String(bar).padStart(3, "0")}:${beat}:${String(sub).padStart(2, "0")}`;
}

export function TransportBar({
  playing: controlledPlaying,
  defaultPlaying = false,
  onPlayingChange,
  recording: controlledRecording,
  defaultRecording = false,
  onRecordingChange,
  loop: controlledLoop,
  defaultLoop = true,
  onLoopChange,
  metronome: controlledMetro,
  defaultMetronome = false,
  onMetronomeChange,
  bpm: controlledBpm,
  defaultBpm = 120,
  onBpmChange,
  timeSignature = "4/4",
  onRewind,
  disabled = false,
  className,
}: TransportBarProps) {
  const { playSound } = useDial();
  const [uPlaying, setUPlaying] = React.useState(defaultPlaying);
  const [uRecording, setURecording] = React.useState(defaultRecording);
  const [uLoop, setULoop] = React.useState(defaultLoop);
  const [uMetro, setUMetro] = React.useState(defaultMetronome);
  const [uBpm, setUBpm] = React.useState(defaultBpm);
  const [beats, setBeats] = React.useState(0);
  const tapTimesRef = React.useRef<number[]>([]);

  const playing = controlledPlaying ?? uPlaying;
  const recording = controlledRecording ?? uRecording;
  const loop = controlledLoop ?? uLoop;
  const metronome = controlledMetro ?? uMetro;
  const bpm = clamp(controlledBpm ?? uBpm, 40, 240);

  const setPlaying = (next: boolean) => {
    if (controlledPlaying === undefined) setUPlaying(next);
    onPlayingChange?.(next);
  };
  const setRecording = (next: boolean) => {
    if (controlledRecording === undefined) setURecording(next);
    onRecordingChange?.(next);
  };
  const setLoop = (next: boolean) => {
    if (controlledLoop === undefined) setULoop(next);
    onLoopChange?.(next);
  };
  const setMetronome = (next: boolean) => {
    if (controlledMetro === undefined) setUMetro(next);
    onMetronomeChange?.(next);
  };
  const setBpm = (next: number) => {
    const clamped = clamp(Math.round(next), 40, 240);
    if (controlledBpm === undefined) setUBpm(clamped);
    onBpmChange?.(clamped);
  };

  React.useEffect(() => {
    if (!playing || disabled) return;
    const stepMs = Math.max(40, Math.round((60_000 / bpm) / 4));
    const timer = window.setInterval(() => {
      setBeats((prev) => {
        const next = prev + 0.25;
        if (metronome && Math.floor(next) !== Math.floor(prev)) {
          playSound("detent", Math.floor(next) % 4 === 0 ? 0.9 : 0.4);
        }
        return loop && next >= 16 ? 0 : next;
      });
    }, stepMs);
    return () => window.clearInterval(timer);
  }, [bpm, disabled, loop, metronome, playSound, playing]);

  const handleStop = () => {
    if (disabled) return;
    playSound("toggle-off");
    setPlaying(false);
    setRecording(false);
    setBeats(0);
  };

  const handleRewind = () => {
    if (disabled) return;
    playSound("click");
    setBeats(0);
    onRewind?.();
  };

  const handlePlayToggle = () => {
    if (disabled) return;
    playSound(playing ? "toggle-off" : "toggle-on");
    setPlaying(!playing);
  };

  const handleRecToggle = () => {
    if (disabled) return;
    const next = !recording;
    playSound(next ? "toggle-on" : "toggle-off");
    setRecording(next);
    if (next && !playing) setPlaying(true);
  };

  const handleTapTempo = () => {
    if (disabled) return;
    playSound("click");
    const now = performance.now();
    const recent = [...tapTimesRef.current.filter((t) => now - t < 2000), now].slice(-4);
    tapTimesRef.current = recent;
    if (recent.length >= 2) {
      let sum = 0;
      for (let i = 1; i < recent.length; i += 1) {
        sum += recent[i] - recent[i - 1];
      }
      const avgMs = sum / (recent.length - 1);
      if (avgMs > 180) {
        setBpm(60_000 / avgMs);
      }
    }
  };

  return (
    <div
      role="toolbar"
      aria-label="Transport controls"
      className={cn(
        "dial-panel flex flex-wrap items-center justify-between gap-3 px-3.5 py-2.5",
        disabled && "opacity-55",
        className,
      )}
    >
      {/* Primary Transport Buttons */}
      <div className="flex flex-wrap items-center gap-1.5">
        <button
          type="button"
          disabled={disabled}
          onClick={handleRewind}
          aria-label="Return to zero"
          className="dial-btn dial-tactile dial-focus-ring inline-flex h-8 w-8 cursor-pointer items-center justify-center border border-[var(--dial-border-strong)] bg-[var(--dial-surface-elevated)] text-[var(--dial-fg)]"
        >
          <SkipBackIcon size={14} />
        </button>

        <button
          type="button"
          disabled={disabled}
          onClick={handleStop}
          aria-label="Stop transport"
          className="dial-btn dial-tactile dial-focus-ring inline-flex h-8 w-8 cursor-pointer items-center justify-center border border-[var(--dial-border-strong)] bg-[var(--dial-surface-elevated)] text-[var(--dial-fg)]"
        >
          <StopIcon size={14} />
        </button>

        <button
          type="button"
          disabled={disabled}
          aria-pressed={playing}
          onClick={handlePlayToggle}
          aria-label={playing ? "Pause playback" : "Start playback"}
          className={cn(
            "dial-btn dial-tactile dial-focus-ring inline-flex h-8 cursor-pointer items-center gap-1.5 border px-3 font-[family-name:var(--dial-font-mono)] text-xs font-bold uppercase transition-colors",
            playing
              ? "border-[var(--dial-success)] bg-[var(--dial-success)] text-[var(--dial-success-fg)]"
              : "border-[var(--dial-border-strong)] bg-[var(--dial-surface-elevated)] text-[var(--dial-fg)]",
          )}
        >
          {playing ? <PauseIcon size={13} /> : <PlayIcon size={13} />}
          <span>{playing ? "PAUSE" : "PLAY"}</span>
        </button>

        <button
          type="button"
          disabled={disabled}
          aria-pressed={recording}
          onClick={handleRecToggle}
          aria-label={recording ? "Stop recording" : "Arm recording"}
          className={cn(
            "dial-btn dial-tactile dial-focus-ring inline-flex h-8 cursor-pointer items-center gap-1.5 border px-2.5 font-[family-name:var(--dial-font-mono)] text-xs font-bold uppercase transition-colors",
            recording
              ? "border-[var(--dial-danger)] bg-[var(--dial-danger)] text-[var(--dial-danger-fg)]"
              : "border-[var(--dial-border-strong)] bg-[var(--dial-surface-elevated)] text-[var(--dial-fg)]",
          )}
        >
          <RecordIcon size={12} />
          <span>REC</span>
        </button>
      </div>

      {/* Timecode Screen */}
      <div
        role="status"
        aria-label={`Position ${formatTimecode(beats)}`}
        className="dial-screen flex items-center gap-3 px-3 py-1.5 font-[family-name:var(--dial-font-mono)]"
      >
        <span className="dial-tabular text-sm font-bold tracking-[0.08em] text-[var(--dial-screen-fg)]">
          {formatTimecode(beats)}
        </span>
        <span className="text-[11px] font-semibold text-[var(--dial-screen-accent)]">
          {timeSignature}
        </span>
      </div>

      {/* Tempo & Loop Controls */}
      <div className="flex flex-wrap items-center gap-1.5">
        <div className="dial-recessed inline-flex items-center gap-1 p-0.5 font-[family-name:var(--dial-font-mono)]">
          <button
            type="button"
            disabled={disabled || bpm <= 40}
            onClick={() => {
              playSound("detent", 0.3);
              setBpm(bpm - 1);
            }}
            aria-label="Decrease BPM"
            className="dial-btn dial-focus-ring inline-flex h-7 w-7 cursor-pointer items-center justify-center border border-transparent text-[var(--dial-fg)] hover:border-[var(--dial-border)]"
          >
            <MinusIcon size={12} />
          </button>
          <span className="dial-tabular min-w-[4.5rem] px-1 text-center text-xs font-bold text-[var(--dial-fg)]">
            {bpm} BPM
          </span>
          <button
            type="button"
            disabled={disabled || bpm >= 240}
            onClick={() => {
              playSound("detent", 0.7);
              setBpm(bpm + 1);
            }}
            aria-label="Increase BPM"
            className="dial-btn dial-focus-ring inline-flex h-7 w-7 cursor-pointer items-center justify-center border border-transparent text-[var(--dial-fg)] hover:border-[var(--dial-border)]"
          >
            <PlusIcon size={12} />
          </button>
        </div>

        <button
          type="button"
          disabled={disabled}
          onClick={handleTapTempo}
          className="dial-btn dial-tactile dial-focus-ring h-8 cursor-pointer border border-[var(--dial-border-strong)] bg-[var(--dial-surface-elevated)] px-2.5 font-[family-name:var(--dial-font-mono)] text-[11px] font-bold uppercase text-[var(--dial-fg)]"
        >
          TAP
        </button>

        <button
          type="button"
          disabled={disabled}
          aria-pressed={loop}
          onClick={() => {
            playSound("click");
            setLoop(!loop);
          }}
          aria-label="Toggle loop"
          className={cn(
            "dial-btn dial-tactile dial-focus-ring inline-flex h-8 cursor-pointer items-center gap-1 border px-2 font-[family-name:var(--dial-font-mono)] text-[11px] font-bold uppercase",
            loop
              ? "border-[var(--dial-accent)] bg-[var(--dial-accent)] text-[var(--dial-accent-fg)]"
              : "border-[var(--dial-border)] bg-[var(--dial-recessed)] text-[var(--dial-muted)]",
          )}
        >
          <RefreshIcon size={12} />
          <span>LOOP</span>
        </button>

        <button
          type="button"
          disabled={disabled}
          aria-pressed={metronome}
          onClick={() => {
            playSound("click");
            setMetronome(!metronome);
          }}
          aria-label="Toggle metronome click"
          className={cn(
            "dial-btn dial-tactile dial-focus-ring h-8 cursor-pointer border px-2 font-[family-name:var(--dial-font-mono)] text-[11px] font-bold uppercase",
            metronome
              ? "border-[var(--dial-accent-2)] bg-[var(--dial-accent-2)] text-[var(--dial-accent-fg)]"
              : "border-[var(--dial-border)] bg-[var(--dial-recessed)] text-[var(--dial-muted)]",
          )}
        >
          CLICK
        </button>
      </div>
    </div>
  );
}
