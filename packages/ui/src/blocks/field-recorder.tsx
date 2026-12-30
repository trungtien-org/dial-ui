/**
 * @registry
 * name="field-recorder"
 * type="block"
 * title="FieldRecorder"
 * description="Portable motorized tape reel field recorder inspired by Teenage Engineering TP-7 & yeet/ui: spinning CNC aluminum platter, REC/PLAY/STOP/REW transport, 16-segment VU bar, input gain control, and playable Web Audio synth memo takes."
 * dependencies="clsx,tailwind-merge"
 */

import * as React from "react";
import { PauseIcon, PlayIcon, StopIcon } from "../icons/DialIcon";
import { dialAudio } from "../lib/audio";
import { cn } from "../lib/cn";
import { useDial } from "../provider/DialProvider";

export type FieldRecorderState = "stopped" | "recording" | "playing" | "paused";
export type FieldTapeSpeed = 0.5 | 1 | 1.5;

const TAPE_SPEEDS: readonly FieldTapeSpeed[] = [0.5, 1, 1.5];

export interface FieldRecorderProps extends React.HTMLAttributes<HTMLDivElement> {
  modelLabel?: string;
  initialMemo?: string;
  onStateChange?: (state: FieldRecorderState) => void;
}

interface RecordedEvent {
  offsetMs: number;
  freq: number;
  label: string;
}

const DEFAULT_TAKE: RecordedEvent[] = [
  { offsetMs: 120, freq: 261.63, label: "C4" },
  { offsetMs: 420, freq: 329.63, label: "E4" },
  { offsetMs: 740, freq: 392.0, label: "G4" },
  { offsetMs: 1080, freq: 493.88, label: "B4" },
  { offsetMs: 1480, freq: 392.0, label: "G4" },
  { offsetMs: 1840, freq: 523.25, label: "C5" },
];

const MEMO_PADS = [
  { label: "C4", freq: 261.63, tone: "var(--dial-accent-2)" },
  { label: "E4", freq: 329.63, tone: "var(--dial-accent-3)" },
  { label: "G4", freq: 392.0, tone: "var(--dial-accent-4)" },
  { label: "B4", freq: 493.88, tone: "var(--dial-accent)" },
] as const;

export function FieldRecorder({
  modelLabel = "TP-7 FIELD RECORDER",
  initialMemo = "MEMO 01 · TAPE A",
  onStateChange,
  className,
  ...props
}: FieldRecorderProps) {
  const { reducedMotion, playSound } = useDial();
  const [transport, setTransport] = React.useState<FieldRecorderState>("stopped");
  const [elapsedMs, setElapsedMs] = React.useState(0);
  const [reelAngle, setReelAngle] = React.useState(0);
  const [gain, setGain] = React.useState(78);
  const [vuLevel, setVuLevel] = React.useState(12);
  const [events, setEvents] = React.useState<RecordedEvent[]>(DEFAULT_TAKE);
  const [activePad, setActivePad] = React.useState<string | null>(null);
  const [braking, setBraking] = React.useState(false);
  const [tapeSpeed, setTapeSpeed] = React.useState<FieldTapeSpeed>(1);

  const startRef = React.useRef<number>(0);
  const lastFrameRef = React.useRef<number>(0);
  const playIdxRef = React.useRef<number>(0);
  const padTimerRef = React.useRef<number | null>(null);

  React.useEffect(() => {
    return () => {
      if (padTimerRef.current !== null) {
        window.clearTimeout(padTimerRef.current);
      }
    };
  }, []);

  const setTransportState = React.useCallback(
    (next: FieldRecorderState) => {
      setTransport(next);
      onStateChange?.(next);
    },
    [onStateChange],
  );

  const triggerSynthNote = React.useCallback(
    (freq: number, padLabel: string) => {
      const vol = Math.max(0.04, Math.min(0.24, (gain / 100) * 0.2));
      dialAudio.playSynthTone({
        frequency: freq,
        waveform: "triangle",
        cutoff: 1600 + gain * 28,
        resonance: 2.2,
        duration: 0.28,
        volume: vol,
      });
      setActivePad(padLabel);
      setVuLevel(Math.min(100, Math.round(gain * 0.95 + 12)));
      if (padTimerRef.current !== null) window.clearTimeout(padTimerRef.current);
      padTimerRef.current = window.setTimeout(() => {
        setActivePad((curr) => (curr === padLabel ? null : curr));
      }, 180);

      if (transport === "recording") {
        const offsetMs = Math.max(0, performance.now() - startRef.current);
        setEvents((prev) => [...prev, { offsetMs, freq, label: padLabel }]);
      }
    },
    [gain, transport],
  );

  React.useEffect(() => {
    if (transport !== "recording" && transport !== "playing") {
      setVuLevel(8);
      return;
    }

    let rafId = 0;
    lastFrameRef.current = performance.now();

    const loop = (now: number) => {
      const dt = Math.min(0.08, (now - lastFrameRef.current) / 1000);
      lastFrameRef.current = now;

      const speed = braking ? 0 : (transport === "recording" ? 78 : 64) * tapeSpeed;
      if (!reducedMotion) {
        setReelAngle((a) => (a + dt * speed) % 360);
      }

      if (!braking) {
        const nextElapsed = now - startRef.current;
        setElapsedMs(nextElapsed);

        if (transport === "recording") {
          // Decay honestly toward idle floor unless the user taps a synth pad (no fake mic noise)
          setVuLevel((prev) => Math.max(8, Math.round(prev * 0.86)));
        } else if (transport === "playing") {
          const take = events.length > 0 ? events : DEFAULT_TAKE;
          const totalDur = Math.max(2400, (take[take.length - 1]?.offsetMs ?? 1800) + 600);
          const loopTime = (nextElapsed * tapeSpeed) % totalDur;
          if (loopTime < 60 * tapeSpeed && playIdxRef.current > 0) {
            playIdxRef.current = 0;
          }
          const nextEv = take[playIdxRef.current];
          if (nextEv && loopTime >= nextEv.offsetMs) {
            playIdxRef.current += 1;
            const vol = Math.max(0.04, Math.min(0.22, (gain / 100) * 0.18));
            dialAudio.playSynthTone({
              frequency: nextEv.freq * tapeSpeed,
              waveform: tapeSpeed < 1 ? "sine" : "triangle",
              cutoff: (1400 + gain * 24) * tapeSpeed,
              resonance: 2,
              duration: 0.25 / Math.max(0.5, tapeSpeed),
              volume: vol,
            });
            setActivePad(nextEv.label);
            setVuLevel(Math.min(98, Math.round(gain * 0.88 + 14)));
            if (padTimerRef.current !== null) window.clearTimeout(padTimerRef.current);
            padTimerRef.current = window.setTimeout(() => {
              setActivePad((curr) => (curr === nextEv.label ? null : curr));
            }, 170);
          } else {
            setVuLevel((prev) => Math.max(14, Math.round(prev * 0.92)));
          }
        }
      }

      rafId = requestAnimationFrame(loop);
    };

    rafId = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(rafId);
  }, [braking, events, gain, reducedMotion, tapeSpeed, transport]);

  const handleRec = () => {
    playSound("toggle-on");
    setEvents([]);
    setElapsedMs(0);
    startRef.current = performance.now();
    playIdxRef.current = 0;
    setTransportState("recording");
  };

  const handlePlay = () => {
    playSound("click");
    if (transport === "playing") {
      setTransportState("paused");
      return;
    }
    startRef.current = performance.now() - (transport === "paused" ? elapsedMs : 0);
    if (transport !== "paused") {
      setElapsedMs(0);
      playIdxRef.current = 0;
    }
    setTransportState("playing");
  };

  const handleStop = () => {
    playSound("toggle-off");
    setTransportState("stopped");
    setElapsedMs(0);
    playIdxRef.current = 0;
  };

  const secTotal = elapsedMs / 1000;
  const mins = String(Math.floor(secTotal / 60)).padStart(2, "0");
  const secs = String(Math.floor(secTotal % 60)).padStart(2, "0");
  const tenths = String(Math.floor((elapsedMs % 1000) / 100));

  const vuSegments = 16;

  return (
    <div
      className={cn(
        "dial-panel dial-card flex flex-col gap-4 p-5",
        className,
      )}
      {...props}
    >
      {/* Top Field Recorder Header */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--dial-border)] pb-2.5">
        <div className="flex items-center gap-2">
          <span
            aria-hidden="true"
            className={cn(
              "h-2.5 w-2.5 rounded-full",
              transport === "recording"
                ? "bg-[var(--dial-danger)] shadow-[0_0_10px_var(--dial-danger)] animate-pulse"
                : transport === "playing"
                  ? "bg-[var(--dial-success)] shadow-[0_0_8px_var(--dial-success)]"
                  : "bg-[var(--dial-border-strong)]",
            )}
          />
          <span className="font-[family-name:var(--dial-font-mono)] text-xs font-bold tracking-[0.12em] text-[var(--dial-fg)] uppercase">
            {modelLabel}
          </span>
        </div>
        <span className="dial-etched whitespace-nowrap">LOCAL SYNTH TAPE</span>
      </div>

      {/* Main Deck: Motorized Tape Reel + OLED Status & VU Meter */}
      <div className="grid items-center gap-4 sm:grid-cols-12">
        {/* Spinning Motorized Reel Platter */}
        <div className="flex flex-col items-center gap-2 sm:col-span-5">
          <button
            type="button"
            onPointerDown={() => setBraking(true)}
            onPointerUp={() => setBraking(false)}
            onPointerLeave={() => setBraking(false)}
            aria-label="Tape reel platter (hold to brake)"
            className="dial-recessed dial-focus-ring relative flex h-32 w-32 cursor-pointer items-center justify-center overflow-hidden rounded-full p-2 shadow-[inset_0_3px_8px_rgba(0,0,0,0.45)]"
          >
            {/* Stationary brushed-metal conic light sheen over the spinning platter */}
            <span
              aria-hidden="true"
              className="pointer-events-none absolute inset-2 z-10 rounded-full opacity-35"
              style={{
                background:
                  "conic-gradient(from 310deg, rgba(255,255,255,0.45) 0deg, rgba(255,255,255,0.03) 75deg, rgba(0,0,0,0.22) 155deg, rgba(255,255,255,0.34) 235deg, rgba(0,0,0,0.16) 305deg, rgba(255,255,255,0.45) 360deg)",
              }}
            />
            <svg
              viewBox="0 0 120 120"
              className="h-full w-full"
              style={{ transform: `rotate(${reelAngle.toFixed(1)}deg)` }}
            >
              <circle
                cx="60"
                cy="60"
                r="54"
                fill="var(--dial-surface-elevated)"
                stroke="var(--dial-border-strong)"
                strokeWidth="2"
              />
              <circle
                cx="60"
                cy="60"
                r="44"
                fill="none"
                stroke="var(--dial-border)"
                strokeWidth="1"
                strokeDasharray="4 4"
              />
              {/* 3 iconic TP-7 radial tape reel windows */}
              {[0, 120, 240].map((deg) => (
                <g key={deg} transform={`rotate(${deg} 60 60)`}>
                  <path
                    d="M 53 20 L 67 20 L 64 42 L 56 42 Z"
                    fill="var(--dial-recessed)"
                    stroke="var(--dial-border-strong)"
                    strokeWidth="1.2"
                  />
                </g>
              ))}
              {/* Center hub spindle */}
              <circle
                cx="60"
                cy="60"
                r="14"
                fill="var(--dial-fg)"
                stroke="var(--dial-accent)"
                strokeWidth="2"
              />
              <circle cx="60" cy="60" r="4" fill="var(--dial-surface)" />
              <line
                x1="60"
                y1="12"
                x2="60"
                y2="20"
                stroke="var(--dial-accent)"
                strokeWidth="3"
                strokeLinecap="round"
              />
            </svg>
          </button>
          <span className="font-[family-name:var(--dial-font-mono)] text-[11px] font-semibold text-[var(--dial-muted)] uppercase">
            {braking
              ? "PLATTER BRAKE"
              : transport === "stopped"
                ? `REEL IDLE · ${tapeSpeed}x`
                : `MOTOR LOCKED · ${tapeSpeed}x`}
          </span>

          {/* Tape Speed Selector (0.5x Lo-Fi / 1x / 1.5x) */}
          <div className="dial-recessed inline-flex items-center gap-1 p-1" role="group" aria-label="Tape playback speed">
            {TAPE_SPEEDS.map((spd) => (
              <button
                key={spd}
                type="button"
                aria-pressed={tapeSpeed === spd}
                onClick={() => {
                  setTapeSpeed(spd);
                  playSound("detent", spd / 1.5);
                }}
                className={cn(
                  "dial-btn dial-focus-ring cursor-pointer px-2 py-0.5 font-[family-name:var(--dial-font-mono)] text-[11px] font-bold transition-colors",
                  tapeSpeed === spd
                    ? "border-[var(--dial-accent)] bg-[var(--dial-accent)] text-[var(--dial-accent-fg)]"
                    : "border-transparent bg-transparent text-[var(--dial-muted)] hover:text-[var(--dial-fg)]",
                )}
              >
                {spd}x
              </button>
            ))}
          </div>
        </div>

        {/* Flush OLED Screen + VU Bar + Gain */}
        <div className="flex flex-col gap-3 sm:col-span-7">
          <div className="dial-screen flex flex-col gap-2 p-3.5">
            <div className="flex items-center justify-between text-[11px] opacity-80">
              <span>{initialMemo}</span>
              <span className="font-bold text-[var(--dial-screen-accent)] uppercase">
                {transport}
              </span>
            </div>

            <div
              role="status"
              aria-label={`Timecode ${mins}:${secs}.${tenths}`}
              className="dial-tabular text-2xl font-bold tracking-[0.14em]"
            >
              {mins}:{secs}
              <span className="opacity-65">.{tenths}</span>
            </div>

            {/* 16-segment live level bar */}
            <div className="flex flex-col gap-1 pt-1">
              <div className="flex items-center justify-between text-[11px] opacity-75">
                <span>LEVEL</span>
                <span className="dial-tabular">{events.length} NOTES</span>
              </div>
              <div
                role="meter"
                aria-label="Audio input level"
                aria-valuemin={0}
                aria-valuemax={100}
                aria-valuenow={vuLevel}
                className="grid grid-cols-16 gap-0.5"
              >
                {Array.from({ length: vuSegments }).map((_, idx) => {
                  const thresh = ((idx + 1) / vuSegments) * 100;
                  const lit = vuLevel >= thresh;
                  const segTone =
                    idx >= 13
                      ? "bg-[var(--dial-danger)]"
                      : idx >= 10
                        ? "bg-[var(--dial-warning)]"
                        : "bg-[var(--dial-success)]";
                  return (
                    <span
                      key={idx}
                      className={cn(
                        "h-2.5 rounded-[2px] transition-opacity duration-75",
                        lit ? segTone : "bg-[var(--dial-screen-fg)]/15",
                      )}
                    />
                  );
                })}
              </div>
            </div>
          </div>

          {/* Synth Pad Output Gain Control */}
          <div className="flex items-center justify-between gap-3">
            <label
              htmlFor="dial-field-rec-gain"
              className="dial-etched shrink-0"
            >
              PAD GAIN
            </label>
            <input
              id="dial-field-rec-gain"
              type="range"
              min={10}
              max={100}
              value={gain}
              onChange={(e) => setGain(Number(e.target.value))}
              aria-label="Microphone input gain"
              className="dial-focus-ring flex-1 accent-[var(--dial-accent)]"
            />
            <span className="dial-tabular w-10 text-right font-[family-name:var(--dial-font-mono)] text-xs font-bold text-[var(--dial-fg)]">
              {gain}%
            </span>
          </div>
        </div>
      </div>

      {/* Playable Synth Memo Pads (Tap to audition or record into take) */}
      <div className="flex flex-col gap-1.5">
        <div className="flex items-center justify-between">
          <span className="dial-etched">SYNTH MEMO PADS</span>
          <span className="font-[family-name:var(--dial-font-mono)] text-[11px] text-[var(--dial-muted)]">
            {transport === "recording" ? "TAP PADS TO RECORD" : "AUDITION / OVERDUB"}
          </span>
        </div>
        <div className="grid grid-cols-4 gap-2">
          {MEMO_PADS.map((pad) => {
            const lit = activePad === pad.label;
            return (
              <button
                key={pad.label}
                type="button"
                onClick={() => triggerSynthNote(pad.freq, pad.label)}
                data-variant="hardware"
                className={cn(
                  "dial-btn dial-tactile dial-focus-ring flex h-10 cursor-pointer items-center justify-center gap-1.5 border font-[family-name:var(--dial-font-mono)] text-xs font-bold transition-colors",
                  lit
                    ? "border-[var(--dial-accent)] bg-[var(--dial-accent)] text-[var(--dial-accent-fg)]"
                    : "border-[var(--dial-border-strong)] bg-[var(--dial-surface-elevated)] text-[var(--dial-fg)] hover:border-[var(--dial-accent)]",
                )}
              >
                <span
                  aria-hidden="true"
                  className="h-2 w-2 rounded-full"
                  style={{ backgroundColor: lit ? "currentColor" : pad.tone }}
                />
                <span>{pad.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Tactile Transport Strip: REC / PLAY / STOP */}
      <div className="grid grid-cols-3 gap-2 pt-1">
        <button
          type="button"
          onClick={handleRec}
          aria-pressed={transport === "recording"}
          data-variant={transport === "recording" ? "primary" : "hardware"}
          className={cn(
            "dial-btn dial-tactile dial-focus-ring inline-flex h-10 cursor-pointer items-center justify-center gap-2 border font-[family-name:var(--dial-font-mono)] text-xs font-bold uppercase",
            transport === "recording"
              ? "border-[var(--dial-danger)] bg-[var(--dial-danger)] text-white"
              : "border-[var(--dial-border-strong)] bg-[var(--dial-surface-elevated)] text-[var(--dial-fg)] hover:border-[var(--dial-danger)]",
          )}
        >
          <span
            aria-hidden="true"
            className={cn(
              "h-2.5 w-2.5 rounded-full",
              transport === "recording" ? "bg-white animate-pulse" : "bg-[var(--dial-danger)]",
            )}
          />
          <span>REC</span>
        </button>

        <button
          type="button"
          onClick={handlePlay}
          aria-pressed={transport === "playing"}
          data-variant={transport === "playing" ? "primary" : "hardware"}
          className={cn(
            "dial-btn dial-tactile dial-focus-ring inline-flex h-10 cursor-pointer items-center justify-center gap-2 border font-[family-name:var(--dial-font-mono)] text-xs font-bold uppercase",
            transport === "playing"
              ? "border-[var(--dial-accent)] bg-[var(--dial-accent)] text-[var(--dial-accent-fg)]"
              : "border-[var(--dial-border-strong)] bg-[var(--dial-surface-elevated)] text-[var(--dial-fg)] hover:border-[var(--dial-accent)]",
          )}
        >
          {transport === "playing" ? <PauseIcon size={14} /> : <PlayIcon size={14} />}
          <span>{transport === "playing" ? "PAUSE" : "PLAY"}</span>
        </button>

        <button
          type="button"
          onClick={handleStop}
          data-variant="secondary"
          className="dial-btn dial-tactile dial-focus-ring inline-flex h-10 cursor-pointer items-center justify-center gap-2 border border-[var(--dial-border-strong)] bg-[var(--dial-recessed)] font-[family-name:var(--dial-font-mono)] text-xs font-bold text-[var(--dial-fg)] uppercase hover:border-[var(--dial-accent)]"
        >
          <StopIcon size={14} />
          <span>STOP</span>
        </button>
      </div>
    </div>
  );
}
