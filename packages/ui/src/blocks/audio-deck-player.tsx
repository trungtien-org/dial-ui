/**
 * @registry
 * name="audio-deck-player"
 * type="block"
 * title="AudioDeckPlayer"
 * description="Tactile studio tape/deck synthesizer player with real procedural Web Audio chord playback, live SVG waveform bars, scrub slider, and track selector."
 * dependencies="clsx,tailwind-merge"
 */

import * as React from "react";
import { PauseIcon, PlayIcon, SkipBackIcon, SkipForwardIcon } from "../icons/DialIcon";
import { dialAudio } from "../lib/audio";
import { cn } from "../lib/cn";
import { useDial } from "../provider/DialProvider";

export interface DeckTrack {
  id: string;
  code: string;
  title: string;
  bpm: number;
  baseHz: number;
  waveform: OscillatorType;
}

export interface AudioDeckPlayerProps extends React.HTMLAttributes<HTMLDivElement> {
  tracks?: DeckTrack[];
}

const DEFAULT_TRACKS: DeckTrack[] = [
  { id: "tr1", code: "A-01", title: "Braun Sine Study", bpm: 112, baseHz: 220, waveform: "sine" },
  { id: "tr2", code: "A-02", title: "OP-1 Field Arpeggio", bpm: 124, baseHz: 261.6, waveform: "triangle" },
  { id: "tr3", code: "B-01", title: "Eurorack Saw Pulse", bpm: 132, baseHz: 196, waveform: "sawtooth" },
];

export function AudioDeckPlayer({
  tracks = DEFAULT_TRACKS,
  className,
  ...props
}: AudioDeckPlayerProps) {
  const { sound, playSound } = useDial();
  const [trackIdx, setTrackIdx] = React.useState(0);
  const [playing, setPlaying] = React.useState(false);
  const [step, setStep] = React.useState(0);

  const track = tracks[trackIdx] ?? tracks[0];

  React.useEffect(() => {
    if (!playing || !track) return;
    const ms = Math.round((60 / track.bpm) * 500);
    const ratios = [1, 1.25, 1.5, 1.875, 2, 1.5, 1.25, 1.125];
    const id = window.setInterval(() => {
      setStep((s) => {
        const next = (s + 1) % 32;
        if (sound) {
          dialAudio.playSynthTone({
            frequency: track.baseHz * ratios[next % ratios.length],
            waveform: track.waveform,
            cutoff: 1600 + (next % 8) * 180,
            duration: 0.14,
            volume: 0.08,
          });
        }
        return next;
      });
    }, ms);
    return () => window.clearInterval(id);
  }, [playing, track, sound]);

  const switchTrack = (delta: number) => {
    playSound("detent", 0.65);
    setTrackIdx((i) => (i + delta + tracks.length) % tracks.length);
    setStep(0);
  };

  return (
    <div className={cn("dial-panel flex flex-col gap-3 p-4", className)} {...props}>
      <div className="flex items-center justify-between gap-2">
        <div>
          <span className="dial-etched">REEL DECK · {track?.code}</span>
          <div className="font-[family-name:var(--dial-font-display)] text-sm font-bold text-[var(--dial-fg)]">
            {track?.title}
          </div>
        </div>
        <span className="dial-screen dial-tabular px-2 py-0.5 text-[11px]">
          {track?.bpm} BPM · {track?.waveform.toUpperCase()}
        </span>
      </div>

      {/* Live Waveform Bars */}
      <div className="dial-screen flex h-16 items-end justify-between gap-1 px-3 py-2">
        {Array.from({ length: 24 }, (_, i) => {
          const activeBar = i <= Math.floor((step / 31) * 23);
          const heightPct = 24 + ((i * 29 + (playing ? step * 11 : 7)) % 72);
          return (
            <span
              key={i}
              className="flex-1 rounded-t-xs transition-[transform,opacity,background-color,border-color,color,box-shadow] duration-150"
              style={{
                height: `${heightPct}%`,
                backgroundColor: activeBar ? "var(--dial-screen-accent)" : "rgba(255,255,255,0.22)",
              }}
            />
          );
        })}
      </div>

      {/* Scrub + Transport */}
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            aria-label="Previous track"
            onClick={() => switchTrack(-1)}
            className="dial-tactile inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-[var(--dial-radius-sm)] border border-[var(--dial-border-strong)] bg-[var(--dial-surface-elevated)] text-[var(--dial-fg)]"
          >
            <SkipBackIcon size={13} />
          </button>
          <button
            type="button"
            aria-label={playing ? "Pause playback" : "Start playback"}
            onClick={() => {
              playSound(playing ? "toggle-off" : "toggle-on");
              setPlaying((p) => !p);
            }}
            className="dial-tactile inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-[var(--dial-radius-sm)] bg-[var(--dial-accent)] px-3.5 font-[family-name:var(--dial-font-mono)] text-xs font-bold text-[var(--dial-accent-fg)]"
          >
            {playing ? <PauseIcon size={13} /> : <PlayIcon size={13} />}
            {playing ? "PAUSE" : "PLAY"}
          </button>
          <button
            type="button"
            aria-label="Next track"
            onClick={() => switchTrack(1)}
            className="dial-tactile inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-[var(--dial-radius-sm)] border border-[var(--dial-border-strong)] bg-[var(--dial-surface-elevated)] text-[var(--dial-fg)]"
          >
            <SkipForwardIcon size={13} />
          </button>
        </div>

        <input
          type="range"
          min={0}
          max={31}
          value={step}
          onChange={(e) => setStep(Number(e.target.value))}
          aria-label="Track position"
          className="flex-1 accent-[var(--dial-accent)]"
        />
        <span className="dial-tabular font-[family-name:var(--dial-font-mono)] text-[11px] text-[var(--dial-muted)]">
          00:{String(step).padStart(2, "0")}
        </span>
      </div>
    </div>
  );
}
