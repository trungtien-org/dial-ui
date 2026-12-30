import * as React from "react";
import {
  Button,
  DIAL_THEME_META,
  LedIndicator,
  OscilloscopeCanvas,
  RotaryKnob,
  SevenSegmentDisplay,
  ToggleGuardSwitch,
  VuMeter,
  dialAudio,
  useDial,
  type OscilloscopeWaveform,
} from "dial-ui";
import { PlayIcon, SparkIcon, StopIcon } from "dial-ui/icons";
import { INVENTORY_STATS } from "../catalog/stats";
import type { CopyDict, Lang } from "../i18n";

const WAVEFORMS: Array<{ id: OscilloscopeWaveform; label: string }> = [
  { id: "sine", label: "SINE" },
  { id: "fm", label: "FM" },
  { id: "sawtooth", label: "SAW" },
  { id: "lissajous", label: "X-Y" },
];

interface SynthKey {
  note: string;
  shortNote: string;
  keyChar: string;
  hz: number;
  sharp?: boolean;
  /** Center percentage across the 8 white keys (each 12.5% wide) */
  leftPct?: number;
}

const WHITE_KEYS: SynthKey[] = [
  { note: "C4", shortNote: "C", keyChar: "A", hz: 261.63 },
  { note: "D4", shortNote: "D", keyChar: "S", hz: 293.66 },
  { note: "E4", shortNote: "E", keyChar: "D", hz: 329.63 },
  { note: "F4", shortNote: "F", keyChar: "F", hz: 349.23 },
  { note: "G4", shortNote: "G", keyChar: "G", hz: 392.0 },
  { note: "A4", shortNote: "A", keyChar: "H", hz: 440.0 },
  { note: "B4", shortNote: "B", keyChar: "J", hz: 493.88 },
  { note: "C5", shortNote: "C5", keyChar: "K", hz: 523.25 },
];

const BLACK_KEYS: SynthKey[] = [
  { note: "C#4", shortNote: "C#", keyChar: "W", hz: 277.18, sharp: true, leftPct: 12.5 },
  { note: "D#4", shortNote: "D#", keyChar: "E", hz: 311.13, sharp: true, leftPct: 25.0 },
  { note: "F#4", shortNote: "F#", keyChar: "T", hz: 369.99, sharp: true, leftPct: 50.0 },
  { note: "G#4", shortNote: "G#", keyChar: "Y", hz: 415.3, sharp: true, leftPct: 62.5 },
  { note: "A#4", shortNote: "A#", keyChar: "U", hz: 466.16, sharp: true, leftPct: 75.0 },
];

const ALL_SYNTH_KEYS: SynthKey[] = [...WHITE_KEYS, ...BLACK_KEYS];
const KEY_TO_NOTE = new Map(ALL_SYNTH_KEYS.map((k) => [k.keyChar.toLowerCase(), k]));
const NOTE_BY_NAME = new Map(ALL_SYNTH_KEYS.map((k) => [k.note, k]));

interface SynthPatchPreset {
  id: string;
  label: string;
  waveform: OscilloscopeWaveform;
  freq: number;
  amp: number;
  mod: number;
  bpm: number;
  chord: boolean;
  arpPattern: string[];
}

const PATCH_PRESETS: SynthPatchPreset[] = [
  {
    id: "braun-bell",
    label: "BRAUN BELL",
    waveform: "fm",
    freq: 2.6,
    amp: 0.76,
    mod: 0.35,
    bpm: 112,
    chord: false,
    arpPattern: ["C4", "E4", "G4", "B4", "C5", "B4", "G4", "E4"],
  },
  {
    id: "op1-lead",
    label: "OP-1 LEAD",
    waveform: "sine",
    freq: 3.4,
    amp: 0.82,
    mod: 0.25,
    bpm: 124,
    chord: true,
    arpPattern: ["D4", "F4", "A4", "C5", "A4", "G4", "E4", "C4"],
  },
  {
    id: "acid-303",
    label: "ACID 303",
    waveform: "sawtooth",
    freq: 4.2,
    amp: 0.86,
    mod: 0.65,
    bpm: 132,
    chord: false,
    arpPattern: ["C4", "C4", "D#4", "G4", "C5", "G4", "F4", "D#4"],
  },
  {
    id: "crt-drone",
    label: "CRT DRONE",
    waveform: "lissajous",
    freq: 1.8,
    amp: 0.72,
    mod: 0.55,
    bpm: 88,
    chord: true,
    arpPattern: ["C4", "G4", "A4", "E4", "F4", "C5", "G4", "D4"],
  },
];

/**
 * Original machined circular/slotted acoustic speaker grille SVG.
 * Concentric circular Braun/OP-1 vent array with delicate depth — zero bitmap/dot-wall noise.
 */
function AcousticSpeakerGrille({ compact = false }: { compact?: boolean }) {
  const holes: Array<{ cx: number; cy: number; r: number }> = [];
  if (compact) {
    // Slim 2-row machined vent strip for compact handheld top bar
    for (let row = 0; row < 2; row++) {
      for (let col = 0; col < 10; col++) {
        holes.push({ cx: 5 + col * 7, cy: 5 + row * 7, r: 1.5 });
      }
    }
    return (
      <svg
        aria-hidden="true"
        viewBox="0 0 74 17"
        className="h-4 w-[74px] shrink-0"
      >
        {holes.map((h, i) => (
          <circle
            key={i}
            cx={h.cx}
            cy={h.cy}
            r={h.r}
            fill="var(--dial-fg)"
            fillOpacity="0.28"
          />
        ))}
      </svg>
    );
  }

  // Concentric Braun/OP-1 acoustic speaker matrix (19x5 machined vent array filling chamber)
  const cols = 19;
  const rows = 5;
  const cxMid = (cols - 1) / 2;
  const cyMid = (rows - 1) / 2;
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const nx = (c - cxMid) / (cxMid + 0.6);
      const ny = (r - cyMid) / (cyMid + 0.8);
      const distSq = nx * nx + ny * ny;
      if (distSq <= 1.18) {
        const radius = distSq < 0.35 ? 2.35 : distSq < 0.75 ? 2.05 : 1.75;
        holes.push({
          cx: 9 + c * 11.2,
          cy: 9 + r * 11,
          r: radius,
        });
      }
    }
  }

  return (
    <div
      aria-hidden="true"
      className="relative flex items-center justify-center rounded-[var(--dial-inner-radius)] border border-[var(--dial-border)]/80 bg-[var(--dial-recessed)]/65 px-2.5 py-2.5 shadow-[inset_0_1px_2px_rgba(0,0,0,0.08)]"
    >
      <svg viewBox="0 0 220 62" className="h-[54px] w-full">
        {holes.map((h, idx) => (
          <g key={idx}>
            <circle cx={h.cx} cy={h.cy + 0.65} r={h.r} fill="var(--dial-bevel-light)" fillOpacity="0.55" />
            <circle cx={h.cx} cy={h.cy} r={h.r} fill="var(--dial-fg)" fillOpacity="0.36" />
          </g>
        ))}
      </svg>
    </div>
  );
}

export function HeroStage({
  copy,
  lang,
  onExploreStudios,
  onExploreComponents,
}: {
  copy: CopyDict["hero"];
  lang: Lang;
  onExploreStudios: () => void;
  onExploreComponents: () => void;
}) {
  const { theme, playSound } = useDial();
  const meta = DIAL_THEME_META[theme];

  const [activePresetId, setActivePresetId] = React.useState<string>("braun-bell");
  const [freq, setFreq] = React.useState(2.6);
  const [amp, setAmp] = React.useState(0.76);
  const [mod, setMod] = React.useState(0.35);
  const [waveform, setWaveform] = React.useState<OscilloscopeWaveform>("fm");
  const [chordMode, setChordMode] = React.useState(false);
  const [arpRunning, setArpRunning] = React.useState(false);
  const [arpStep, setArpStep] = React.useState(0);
  const [overdriveArmed, setOverdriveArmed] = React.useState(false);
  const [activeNote, setActiveNote] = React.useState<string | null>(null);
  const [activeHz, setActiveHz] = React.useState<number | null>(null);
  const [noteImpulse, setNoteImpulse] = React.useState(0);

  const activePreset =
    PATCH_PRESETS.find((p) => p.id === activePresetId) ?? PATCH_PRESETS[0];

  const noteTimerRef = React.useRef<number | null>(null);
  const arpStepRef = React.useRef<number>(0);

  // Live snapshot ref so ARP interval & synchronous preset audition never read stale React state
  const synthParamsRef = React.useRef({
    waveform,
    freq,
    amp,
    mod,
    chordMode,
    overdriveArmed,
  });
  synthParamsRef.current = {
    waveform,
    freq,
    amp,
    mod,
    chordMode,
    overdriveArmed,
  };

  React.useEffect(() => {
    return () => {
      if (noteTimerRef.current !== null) {
        window.clearTimeout(noteTimerRef.current);
      }
    };
  }, []);

  const playSynthKey = React.useCallback(
    (
      entry: { note: string; hz: number },
      override?: Partial<{
        waveform: OscilloscopeWaveform;
        freq: number;
        amp: number;
        mod: number;
        chord: boolean;
        overdriveArmed: boolean;
      }>,
    ) => {
      const snap = synthParamsRef.current;
      const effWave = override?.waveform ?? snap.waveform;
      const effFreq = override?.freq ?? snap.freq;
      const effAmp = override?.amp ?? snap.amp;
      const effMod = override?.mod ?? snap.mod;
      const effChord = override?.chord ?? snap.chordMode;
      const effOverdrive = override?.overdriveArmed ?? snap.overdriveArmed;

      const oscType: OscillatorType =
        effWave === "sawtooth"
          ? "sawtooth"
          : effWave === "fm"
            ? "triangle"
            : effWave === "lissajous"
              ? "square"
              : "sine";
      const pitchHz = effOverdrive ? entry.hz * 1.5 : entry.hz;
      const cutoff = 700 + effFreq * 900 + effMod * 1800;
      const resonance = 2 + effMod * 8;
      // Honest gain: 0% is truly silent (no forced 0.05 floor)
      const vol = effAmp <= 0 ? 0 : Math.min(0.24, effAmp * 0.2);

      if (vol > 0) {
        if (effChord) {
          dialAudio.playChordTone({
            frequencies: [pitchHz, pitchHz * 1.2599, pitchHz * 1.4983],
            waveform: oscType,
            cutoff,
            resonance,
            duration: 0.34,
            volume: vol,
          });
        } else {
          dialAudio.playSynthTone({
            frequency: pitchHz,
            waveform: oscType,
            cutoff,
            resonance,
            duration: 0.28,
            volume: vol,
            detuneCents: 6,
            subMix: effOverdrive ? 0.28 : 0.16,
          });
        }
      }

      setActiveNote(entry.note);
      setActiveHz(pitchHz);
      setNoteImpulse(vol > 0 ? 18 : 0);
      if (noteTimerRef.current !== null) window.clearTimeout(noteTimerRef.current);
      noteTimerRef.current = window.setTimeout(() => {
        setActiveNote((curr) => (curr === entry.note ? null : curr));
        setNoteImpulse(0);
      }, 220);
    },
    [],
  );

  // Stable ARP clock: ONLY restarts when arpRunning or preset tempo/id changes.
  // Twisting CUTOFF / GAIN / MOD or toggling CHORD smoothly shapes the next step without double-firing or jitter.
  React.useEffect(() => {
    if (!arpRunning) return;
    const pattern = activePreset.arpPattern;
    const stepMs = Math.max(115, Math.round(60_000 / activePreset.bpm / 2));
    const fireStep = () => {
      const idx = arpStepRef.current % pattern.length;
      const noteName = pattern[idx];
      const entry = NOTE_BY_NAME.get(noteName);
      if (entry) {
        playSynthKey(entry);
      }
      setArpStep(idx);
      arpStepRef.current = (idx + 1) % pattern.length;
    };

    fireStep();
    const timer = window.setInterval(fireStep, stepMs);
    return () => window.clearInterval(timer);
  }, [activePreset.id, activePreset.bpm, activePreset.arpPattern, arpRunning, playSynthKey]);

  const applyPreset = (preset: SynthPatchPreset) => {
    playSound("detent", 0.6);
    // Synchronously update ref before auditioning so first note ALWAYS uses the new preset's exact voice params
    synthParamsRef.current = {
      ...synthParamsRef.current,
      waveform: preset.waveform,
      freq: preset.freq,
      amp: preset.amp,
      mod: preset.mod,
      chordMode: preset.chord,
    };
    setActivePresetId(preset.id);
    setWaveform(preset.waveform);
    setFreq(preset.freq);
    setAmp(preset.amp);
    setMod(preset.mod);
    setChordMode(preset.chord);
    arpStepRef.current = 0;
    setArpStep(0);
    if (!arpRunning) {
      const firstNote = NOTE_BY_NAME.get(preset.arpPattern[0]);
      if (firstNote) {
        playSynthKey(firstNote, {
          waveform: preset.waveform,
          freq: preset.freq,
          amp: preset.amp,
          mod: preset.mod,
          chord: preset.chord,
        });
      }
    }
  };

  React.useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.repeat || e.metaKey || e.ctrlKey || e.altKey) return;
      const target = e.target as HTMLElement | null;
      if (
        !target ||
        target.tagName === "INPUT" ||
        target.tagName === "TEXTAREA" ||
        target.tagName === "SELECT" ||
        target.isContentEditable ||
        Boolean(
          target.closest(
            '[contenteditable="true"], [role="textbox"], [role="combobox"], [role="searchbox"]',
          ),
        )
      ) {
        return;
      }
      const entry = KEY_TO_NOTE.get(e.key.toLowerCase());
      if (entry) {
        playSynthKey(entry);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [playSynthKey]);

  // Honest VU output: stays at 0 (-∞ dB) while idle or muted (GAIN = 0%); only meters active synth voice
  const isAudible = Boolean(activeNote) && amp > 0;
  const vuLevel = isAudible
    ? Math.min(99, Math.round(amp * 66 + (overdriveArmed ? 18 : 0) + mod * 10 + noteImpulse))
    : 0;
  const hzDisplay = (activeHz ?? freq * 165.4).toFixed(1);

  const eraScreenLabel =
    theme === "field"
      ? "OLED · SYNTH"
      : theme === "rams"
        ? "MONITOR · OUT"
        : theme === "eurorack"
          ? "VCO / VCF"
          : theme === "avionics"
            ? "SIGNAL VECTOR"
            : "CRT · CH1";

  const statusText = arpRunning
    ? `ARP ${activePreset.bpm} BPM`
    : activeNote
      ? `${activeNote} · ${hzDisplay} Hz`
      : overdriveArmed
        ? "BOOST"
        : activePreset.label;

  return (
    <section className="flex flex-col gap-3 sm:gap-5">
      {/* Quiet Studio Header Strip — instrument is the hero, not a marketing column */}
      <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between sm:gap-4">
        <div className="min-w-0 flex flex-col gap-1">
          <h1 className="dial-display-title font-[family-name:var(--dial-font-display)] text-xl font-bold tracking-tight text-[var(--dial-fg)] leading-[1.15] sm:text-3xl lg:text-[2.1rem]">
            {copy.title}
          </h1>
          <p className="max-w-2xl text-xs text-[var(--dial-muted)] leading-relaxed sm:text-sm">
            {copy.subtitle}
          </p>
        </div>

        <div className="flex shrink-0 flex-wrap items-center gap-2">
          <Button variant="primary" size="sm" onClick={onExploreComponents}>
            {copy.ctaPrimary} ({INVENTORY_STATS.liveShowcaseCount})
          </Button>
          <Button variant="secondary" size="sm" onClick={onExploreStudios}>
            <SparkIcon size={14} />
            {copy.ctaSecondary}
          </Button>
        </div>
      </div>

      {/* ========================================================================
       * FULL-WIDTH HORIZONTAL TABLETOP SYNTHESIZER (Desktop)
       * & HANDHELD POCKET INSTRUMENT (Mobile)
       * ======================================================================== */}
      <div
        aria-label={copy.deckTitle}
        className="dial-panel relative overflow-hidden border-[var(--dial-border-strong)]"
        style={{
          borderRadius: "var(--dial-radius-lg)",
          boxShadow:
            "inset 0 1px 0 var(--dial-bevel-light), 0 10px 30px rgba(18, 16, 12, 0.08)",
        }}
      >
        {/* Top Machined Nameplate Rail — compact model mark + live voice status */}
        <div className="flex items-center justify-between gap-2 border-b border-[var(--dial-border)] bg-[var(--dial-surface-elevated)]/80 px-3 py-2 sm:px-5 sm:py-2.5">
          <div className="flex min-w-0 items-center gap-2.5">
            <span
              aria-hidden="true"
              className="h-2.5 w-2.5 shrink-0 rounded-full bg-[var(--dial-accent)]"
            />
            <span className="whitespace-nowrap font-[family-name:var(--dial-font-mono)] text-xs font-bold tracking-[0.14em] text-[var(--dial-fg)] uppercase">
              {copy.deckTitle}
            </span>
            <span className="hidden text-xs text-[var(--dial-muted)] sm:inline">
              · {meta.name}
            </span>
          </div>

          <div className="flex items-center gap-2.5">
            <div className="hidden sm:block lg:hidden">
              <AcousticSpeakerGrille compact />
            </div>
            <span
              data-testid="synth-status"
              className="dial-tabular inline-flex items-center gap-1.5 font-[family-name:var(--dial-font-mono)] text-[11px] font-semibold tracking-[0.06em] text-[var(--dial-muted)] uppercase"
            >
              <span
                aria-hidden="true"
                className={`h-1.5 w-1.5 rounded-full ${
                  arpRunning || activeNote
                    ? "bg-[var(--dial-accent)]"
                    : "bg-[var(--dial-success)]"
                }`}
              />
              <span className="max-w-[120px] truncate sm:max-w-none">{statusText}</span>
            </span>
          </div>
        </div>

        {/* ====================================================================
         * SYNTH DECK: Tonal Functional Zoning
         * Mobile order (Handheld Pocket Synth): Monitor -> Transport/Presets -> Piano -> Knobs
         * Desktop order (Tabletop Synth): [Speaker/Presets | Monitor/VU | Knobs] over full-width Piano
         * ==================================================================== */}
        <div className="grid grid-cols-1 lg:grid-cols-12">
          {/* ZONE A (Desktop Left / Mobile Middle): Speaker Grille, Transport & Patch Bank */}
          <div className="order-2 flex flex-col justify-between gap-3 border-b border-[var(--dial-border)] bg-[var(--dial-surface)] p-3 sm:p-4 lg:order-1 lg:col-span-3 lg:border-r lg:border-b-0 lg:p-5">
            <div className="hidden flex-col gap-2.5 lg:flex">
              <div className="flex items-center justify-between">
                <span className="dial-etched">
                  {lang === "vi" ? "LOA · PHÁT" : "SPEAKER · VOICE"}
                </span>
                <LedIndicator on color="green" pulse={arpRunning} size="sm" />
              </div>
              <AcousticSpeakerGrille />
            </div>

            {/* Primary Transport: Auto-Play Sequence (ARP) & CHORD */}
            <div className="flex flex-col gap-2">
              <span className="hidden dial-etched lg:inline">
                {lang === "vi" ? "TỰ CHẠY NỐT · HỢP ÂM" : "AUTO-PLAY (ARP) · CHORD"}
              </span>
              <div className="grid grid-cols-2 gap-2 lg:grid-cols-1 xl:grid-cols-2">
                <button
                  type="button"
                  aria-pressed={arpRunning}
                  title={
                    lang === "vi"
                      ? "Tự động phát lặp chuỗi nốt theo mẫu âm (Arpeggiator)"
                      : "Automatically plays a repeating note pattern (Arpeggiator)"
                  }
                  onClick={() => {
                    playSound(arpRunning ? "toggle-off" : "toggle-on");
                    setArpRunning((r) => !r);
                  }}
                  className={`dial-tactile dial-hit-44 dial-focus-ring inline-flex min-h-[38px] cursor-pointer items-center justify-center gap-1.5 rounded-[var(--dial-radius-sm)] border px-2 font-[family-name:var(--dial-font-mono)] text-xs font-bold uppercase whitespace-nowrap transition-colors ${
                    arpRunning
                      ? "border-[var(--dial-accent)] bg-[var(--dial-accent)] text-[var(--dial-accent-fg)]"
                      : "border-[var(--dial-border-strong)] bg-[var(--dial-surface-elevated)] text-[var(--dial-fg)] hover:border-[var(--dial-accent)]"
                  }`}
                >
                  {arpRunning ? <StopIcon size={13} /> : <PlayIcon size={13} />}
                  <span>{arpRunning ? copy.stopArp : copy.playArp}</span>
                </button>
                <button
                  type="button"
                  aria-pressed={chordMode}
                  onClick={() => {
                    playSound("click");
                    setChordMode((c) => !c);
                  }}
                  className={`dial-tactile dial-hit-44 dial-focus-ring inline-flex min-h-[38px] cursor-pointer items-center justify-center gap-1 rounded-[var(--dial-radius-sm)] border px-2 font-[family-name:var(--dial-font-mono)] text-xs font-bold uppercase whitespace-nowrap transition-colors ${
                    chordMode
                      ? "border-[var(--dial-accent-2)] bg-[var(--dial-accent-2)] text-[var(--dial-accent-fg)]"
                      : "border-[var(--dial-border-strong)] bg-[var(--dial-surface-elevated)] text-[var(--dial-fg)] hover:border-[var(--dial-border-strong)]"
                  }`}
                >
                  <span>{copy.chord}</span>
                </button>
              </div>
            </div>

            {/* 4 Patch Presets */}
            <div className="flex flex-col gap-1.5">
              <span className="hidden dial-etched lg:inline">
                {lang === "vi" ? "MẪU ÂM" : "PATCH BANK"}
              </span>
              <div
                className="grid grid-cols-2 gap-1.5"
                role="group"
                aria-label="Synth patch presets"
              >
                {PATCH_PRESETS.map((preset) => {
                  const isActive = activePresetId === preset.id;
                  return (
                    <button
                      key={preset.id}
                      type="button"
                      aria-pressed={isActive}
                      onClick={() => applyPreset(preset)}
                      className={`dial-tactile-chip dial-hit-44 dial-focus-ring flex min-h-[36px] cursor-pointer items-center justify-between gap-1 rounded-[var(--dial-radius-sm)] border px-2.5 py-1.5 text-left font-[family-name:var(--dial-font-mono)] text-[11px] font-semibold uppercase transition-colors ${
                        isActive
                          ? "border-[var(--dial-accent)] bg-[var(--dial-accent)] text-[var(--dial-accent-fg)]"
                          : "border-[var(--dial-border)] bg-[var(--dial-recessed)]/65 text-[var(--dial-fg)] hover:border-[var(--dial-border-strong)]"
                      }`}
                    >
                      <span className="truncate">{preset.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* ZONE B (Desktop Center / Mobile Top): Recessed Monitor & Waveform Controls */}
          <div className="order-1 flex flex-col justify-between gap-3 border-b border-[var(--dial-border)] bg-[var(--dial-recessed)]/45 p-3 sm:p-4 lg:order-2 lg:col-span-5 lg:border-r lg:border-b-0 lg:p-5">
            <OscilloscopeCanvas
              waveform={waveform}
              frequency={
                activeHz
                  ? (activeHz / 165.4) * (overdriveArmed ? 1.3 : 1)
                  : overdriveArmed
                    ? freq * 1.45
                    : freq
              }
              amplitude={overdriveArmed ? Math.min(0.98, amp + 0.16) : amp}
              modulation={overdriveArmed ? Math.min(1, mod + 0.35) : mod}
              secondaryTrace={overdriveArmed || Boolean(activeNote) || arpRunning}
              label={
                arpRunning
                  ? `${eraScreenLabel} · ${arpStep + 1}/8`
                  : activeNote
                    ? `${eraScreenLabel} · ${activeNote}`
                    : eraScreenLabel
              }
              timebaseLabel="2.0 ms"
              voltsLabel="1.0 V"
              height={128}
              className="border-[var(--dial-border)] bg-[var(--dial-surface)] shadow-none"
            />

            {/* Waveform Selector + Frequency Readout */}
            <div className="flex items-center justify-between gap-2">
              <div
                role="group"
                aria-label="Waveform selector"
                className="inline-flex items-center gap-0.5 rounded-[var(--dial-radius-sm)] border border-[var(--dial-border)] bg-[var(--dial-surface)] p-0.5"
              >
                {WAVEFORMS.map((w) => (
                  <button
                    key={w.id}
                    type="button"
                    aria-pressed={waveform === w.id}
                    onClick={() => {
                      playSound("click");
                      setWaveform(w.id);
                    }}
                    className={`dial-focus-ring min-h-[30px] cursor-pointer whitespace-nowrap rounded-[var(--dial-recessed-inner-radius)] px-1.5 font-[family-name:var(--dial-font-mono)] text-[11px] font-semibold uppercase transition-colors sm:px-2.5 ${
                      waveform === w.id
                        ? "bg-[var(--dial-accent)] text-[var(--dial-accent-fg)]"
                        : "text-[var(--dial-muted)] hover:text-[var(--dial-fg)]"
                    }`}
                  >
                    {w.label}
                  </button>
                ))}
              </div>
              <SevenSegmentDisplay value={hzDisplay} unit="Hz" size="sm" />
            </div>

            {/* Honest Output Bus Meter: 0 (-∞ dB) while idle, meters live synth voice on play */}
            <div className="hidden lg:block">
              <VuMeter
                value={vuLevel}
                rightValue={vuLevel === 0 ? 0 : Math.max(4, vuLevel - 6)}
                mode="led"
                label={
                  vuLevel === 0
                    ? lang === "vi"
                      ? "TÍN HIỆU RA · IM LẶNG"
                      : "OUTPUT · IDLE"
                    : lang === "vi"
                      ? "TÍN HIỆU RA"
                      : "OUTPUT"
                }
                className="border-[var(--dial-border)] bg-[var(--dial-surface)] shadow-none"
              />
            </div>
          </div>

          {/* ZONE C (Desktop Right / Mobile Bottom): Coaxial Analog Encoders & Boost Guard */}
          <div className="order-4 flex flex-col justify-between gap-4 border-t border-[var(--dial-border)] bg-[var(--dial-surface-elevated)]/65 p-3 sm:p-4 lg:order-3 lg:col-span-4 lg:border-t-0 lg:p-5">
            <div className="flex items-center justify-between">
              <span className="dial-etched">
                {lang === "vi" ? "BỘ LỌC · ÂM LƯỢNG · ĐIỀU CHẾ" : "FILTER · GAIN · MOD"}
              </span>
              <LedIndicator
                on={overdriveArmed}
                color="red"
                pulse={overdriveArmed}
                label="CLIP"
                size="sm"
              />
            </div>

            {/* 3 Coaxial Encoders in clean balanced alignment */}
            <div className="grid grid-cols-3 place-items-center gap-2 py-1">
              <RotaryKnob
                label="CUTOFF"
                value={freq}
                min={0.6}
                max={6}
                step={0.1}
                unit="x"
                color="accent"
                onValueChange={setFreq}
              />
              <RotaryKnob
                label="GAIN"
                value={amp}
                min={0}
                max={1}
                step={0.02}
                color="accent-2"
                formatValue={(v) => `${Math.round(v * 100)}%`}
                onValueChange={setAmp}
              />
              <RotaryKnob
                label="MOD"
                value={mod}
                min={0}
                max={1}
                step={0.05}
                detents={11}
                color="accent-3"
                formatValue={(v) => `${Math.round(v * 100)}%`}
                onValueChange={setMod}
              />
            </div>

            {/* Guarded Boost Switch & Tactile Hint */}
            <div className="flex items-center justify-between gap-3 border-t border-[var(--dial-border)]/80 pt-3">
              <div className="min-w-0 flex flex-col gap-0.5">
                <span className="font-[family-name:var(--dial-font-mono)] text-xs font-semibold text-[var(--dial-fg)]">
                  {lang === "vi" ? "Tầng khuếch đại" : "Harmonic boost"}
                </span>
                <span className="text-xs text-[var(--dial-muted)] leading-snug">
                  {copy.deckHint}
                </span>
              </div>
              <div className="shrink-0">
                <ToggleGuardSwitch
                  label="BOOST"
                  checked={overdriveArmed}
                  onCheckedChange={setOverdriveArmed}
                />
              </div>
            </div>
          </div>
        {/* ====================================================================
         * FULL-WIDTH GEOMETRIC PIANO KEYBED (Real White + Offset Black Keys)
         * Mobile: sits right below Transport/Presets for immediate handheld play
         * Desktop: spans the entire front edge of the tabletop synth
         * ==================================================================== */}
        <div className="order-3 border-t border-[var(--dial-border-strong)]/70 bg-[var(--dial-recessed)]/75 px-3 pt-2.5 pb-3 sm:px-5 sm:pt-3 sm:pb-4 lg:order-4 lg:col-span-12">
          <div className="mb-2 flex flex-wrap items-center justify-between gap-1.5">
            <span className="font-[family-name:var(--dial-font-mono)] text-[11px] font-semibold tracking-[0.06em] text-[var(--dial-muted)] uppercase">
              {copy.keysLabel}
            </span>
            <span className="dial-tabular font-[family-name:var(--dial-font-mono)] text-[11px] font-bold text-[var(--dial-accent)]">
              {arpRunning
                ? `ARP ${activePreset.bpm} BPM · ${activeNote ?? "LOCK"}`
                : activeNote
                  ? `${activeNote} · ${hzDisplay} Hz`
                  : copy.keysIdle}
            </span>
          </div>

          {/* Geometric Piano Keybed Container */}
          <div
            role="group"
            aria-label={lang === "vi" ? "Bàn phím đàn synthesizer 1 quãng tám" : "One-octave synthesizer piano keyboard"}
            className="relative select-none"
          >
            {/* 8 Vertical White Keys */}
            <div className="grid grid-cols-8 gap-1 sm:gap-1.5">
              {WHITE_KEYS.map((k) => {
                const pressed = activeNote === k.note;
                return (
                  <button
                    key={k.note}
                    type="button"
                    aria-pressed={pressed}
                    aria-label={`Play note ${k.note} (key ${k.keyChar})`}
                    onPointerDown={(e) => {
                      e.preventDefault();
                      playSynthKey(k);
                    }}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" || e.key === " ") {
                        e.preventDefault();
                        playSynthKey(k);
                      }
                    }}
                    className={`dial-focus-ring relative flex h-[104px] min-w-0 cursor-pointer flex-col items-center justify-end gap-0.5 rounded-t-[2px] rounded-b-[6px] border pb-2 font-[family-name:var(--dial-font-mono)] transition-[transform,background-color,border-color] duration-75 sm:h-[132px] sm:pb-2.5 ${
                      pressed
                        ? "translate-y-[2px] border-[var(--dial-accent)] bg-[var(--dial-accent)] text-[var(--dial-accent-fg)]"
                        : "border-[var(--dial-border-strong)] bg-[var(--dial-surface-elevated)] text-[var(--dial-fg)] shadow-[inset_0_1px_0_var(--dial-bevel-light),inset_0_-3px_0_rgba(0,0,0,0.09)] hover:border-[var(--dial-accent)]"
                    }`}
                  >
                    <span className="hidden text-[10px] font-semibold opacity-55 sm:inline">
                      {k.keyChar}
                    </span>
                    <span className="text-[11px] font-bold leading-none">
                      {k.shortNote}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* 5 Offset Black Sharp Keys (true piano geometry: C#, D#, [gap E-F], F#, G#, A#) */}
            {BLACK_KEYS.map((k) => {
              const pressed = activeNote === k.note;
              return (
                <button
                  key={k.note}
                  type="button"
                  aria-pressed={pressed}
                  aria-label={`Play note ${k.note} (key ${k.keyChar})`}
                  onPointerDown={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    playSynthKey(k);
                  }}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      playSynthKey(k);
                    }
                  }}
                  style={{ left: `${k.leftPct}%` }}
                  className={`dial-focus-ring absolute top-0 z-10 flex h-[60px] w-[9.2%] -translate-x-1/2 cursor-pointer flex-col items-center justify-end gap-0.5 rounded-t-[2px] rounded-b-[5px] border pb-1.5 font-[family-name:var(--dial-font-mono)] transition-[transform,background-color,border-color] duration-75 sm:h-[78px] sm:w-[7.8%] sm:pb-2 ${
                    pressed
                      ? "translate-y-[2px] border-[var(--dial-accent)] bg-[var(--dial-accent)] text-[var(--dial-accent-fg)]"
                      : "border-[#07080a] bg-[#0c0e12] text-[#e5e7eb] shadow-[inset_0_1px_0_rgba(255,255,255,0.14),inset_0_-3px_0_rgba(0,0,0,0.55),0_3px_6px_rgba(0,0,0,0.28)] hover:border-[var(--dial-accent)]"
                  }`}
                >
                  <span className="hidden text-[10px] font-semibold opacity-60 md:inline">
                    {k.keyChar}
                  </span>
                  <span className="text-[10px] font-bold leading-none sm:text-[11px]">
                    {k.shortNote}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
        </div>
      </div>
    </section>
  );
}
