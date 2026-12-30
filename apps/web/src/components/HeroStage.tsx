import * as React from "react";
import {
  Badge,
  Button,
  DIAL_THEME_META,
  HardwareRack,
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
import { CheckIcon, CopyIcon, PlayIcon, SparkIcon, StopIcon } from "dial-ui/icons";
import type { CopyDict } from "../i18n";

const WAVEFORMS: OscilloscopeWaveform[] = ["sine", "fm", "sawtooth", "lissajous"];

const SYNTH_KEYS: Array<{
  note: string;
  keyChar: string;
  hz: number;
  sharp?: boolean;
}> = [
  { note: "C4", keyChar: "A", hz: 261.63 },
  { note: "C#4", keyChar: "W", hz: 277.18, sharp: true },
  { note: "D4", keyChar: "S", hz: 293.66 },
  { note: "D#4", keyChar: "E", hz: 311.13, sharp: true },
  { note: "E4", keyChar: "D", hz: 329.63 },
  { note: "F4", keyChar: "F", hz: 349.23 },
  { note: "F#4", keyChar: "T", hz: 369.99, sharp: true },
  { note: "G4", keyChar: "G", hz: 392.0 },
  { note: "G#4", keyChar: "Y", hz: 415.3, sharp: true },
  { note: "A4", keyChar: "H", hz: 440.0 },
  { note: "A#4", keyChar: "U", hz: 466.16, sharp: true },
  { note: "B4", keyChar: "J", hz: 493.88 },
  { note: "C5", keyChar: "K", hz: 523.25 },
];

const KEY_TO_NOTE = new Map(SYNTH_KEYS.map((k) => [k.keyChar.toLowerCase(), k]));
const NOTE_BY_NAME = new Map(SYNTH_KEYS.map((k) => [k.note, k]));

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

const INSTALL_CMD =
  "npx shadcn@latest add https://trungtien-org.github.io/dial-ui/r/rotary-knob.json";

export function HeroStage({
  copy,
  onExploreStudios,
  onExploreComponents,
}: {
  copy: CopyDict["hero"];
  onExploreStudios: () => void;
  onExploreComponents: () => void;
}) {
  const { theme, mode, playSound } = useDial();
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
  const [copied, setCopied] = React.useState(false);
  const [activeNote, setActiveNote] = React.useState<string | null>(null);
  const [activeHz, setActiveHz] = React.useState<number | null>(null);
  const [noteImpulse, setNoteImpulse] = React.useState(0);

  const activePreset =
    PATCH_PRESETS.find((p) => p.id === activePresetId) ?? PATCH_PRESETS[0];

  const noteTimerRef = React.useRef<number | null>(null);
  const arpStepRef = React.useRef<number>(0);

  React.useEffect(() => {
    return () => {
      if (noteTimerRef.current !== null) {
        window.clearTimeout(noteTimerRef.current);
      }
    };
  }, []);

  const playSynthKey = React.useCallback(
    (entry: { note: string; hz: number }, forceChord?: boolean) => {
      const oscType: OscillatorType =
        waveform === "sawtooth"
          ? "sawtooth"
          : waveform === "fm"
            ? "triangle"
            : waveform === "lissajous"
              ? "square"
              : "sine";
      const pitchHz = overdriveArmed ? entry.hz * 1.5 : entry.hz;
      const cutoff = 700 + freq * 900 + mod * 1800;
      const resonance = 2 + mod * 8;
      const vol = Math.max(0.05, Math.min(0.24, amp * 0.2));

      if (forceChord ?? chordMode) {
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
          subMix: overdriveArmed ? 0.28 : 0.16,
        });
      }

      setActiveNote(entry.note);
      setActiveHz(pitchHz);
      setNoteImpulse(18);
      if (noteTimerRef.current !== null) window.clearTimeout(noteTimerRef.current);
      noteTimerRef.current = window.setTimeout(() => {
        setActiveNote((curr) => (curr === entry.note ? null : curr));
        setNoteImpulse(0);
      }, 220);
    },
    [amp, chordMode, freq, mod, overdriveArmed, waveform],
  );

  // Live arpeggiator loop (starts strictly on user click; responds live to knob/preset changes)
  React.useEffect(() => {
    if (!arpRunning) return;
    const stepMs = Math.max(115, Math.round((60_000 / activePreset.bpm) / 2));
    const fireStep = () => {
      const pattern = activePreset.arpPattern;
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
  }, [activePreset, arpRunning, playSynthKey]);

  const applyPreset = (preset: SynthPatchPreset) => {
    playSound("detent", 0.6);
    setActivePresetId(preset.id);
    setWaveform(preset.waveform);
    setFreq(preset.freq);
    setAmp(preset.amp);
    setMod(preset.mod);
    setChordMode(preset.chord);
    arpStepRef.current = 0;
    setArpStep(0);
    // Audition root note immediately when not already looping
    if (!arpRunning) {
      const firstNote = NOTE_BY_NAME.get(preset.arpPattern[0]);
      if (firstNote) playSynthKey(firstNote, preset.chord);
    }
  };

  // Computer keyboard playback (A S D F G H J K + W E T Y U) when not typing in an input
  React.useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.repeat || e.metaKey || e.ctrlKey || e.altKey) return;
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return;
      const entry = KEY_TO_NOTE.get(e.key.toLowerCase());
      if (entry) {
        playSynthKey(entry);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [playSynthKey]);

  const vuLevel = Math.min(
    99,
    Math.round(amp * 66 + (overdriveArmed ? 18 : 0) + mod * 10 + noteImpulse),
  );
  const hzDisplay = (activeHz ?? freq * 165.4).toFixed(1);

  const handleCopyInstall = async () => {
    try {
      await navigator.clipboard.writeText(INSTALL_CMD);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1500);
    } catch {
      // ignore
    }
  };

  const specMetrics = [
    { code: "CH-01", value: "5 × 2", label: copy.stats.themes },
    { code: "CH-02", value: "66", label: copy.stats.components },
    { code: "CH-03", value: "45", label: copy.stats.hardware },
    { code: "CH-04", value: "71", label: copy.stats.icons },
  ];

  const eraScreenLabel =
    theme === "field"
      ? "OLED · OP-1 SYNTH ENGINE"
      : theme === "rams"
        ? "BRAUN SK-4 · ANALOG MONITOR"
        : theme === "eurorack"
          ? "3U VCO/VCF · MODULAR BUS"
          : theme === "avionics"
            ? "MFD HUD · SIGNAL VECTOR"
            : "TEK 2465 · P31 CRT SCOPE";

  return (
    <section className="grid items-start gap-7 lg:grid-cols-12">
      {/* Left Industrial Instrument Nameplate Console */}
      <div className="dial-panel dial-card relative flex flex-col gap-5 overflow-hidden p-5 sm:p-6 lg:col-span-6">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--dial-border)] pb-3">
          <div className="flex items-center gap-2.5">
            <span className="h-2.5 w-2.5 rounded-full bg-[var(--dial-accent)] shadow-[0_0_8px_var(--dial-accent)]" />
            <span className="font-[family-name:var(--dial-font-mono)] text-xs font-bold tracking-[0.14em] text-[var(--dial-fg)] uppercase">
              {meta.modelCode}
            </span>
            <span className="font-[family-name:var(--dial-font-mono)] text-[11px] font-semibold tracking-wider text-[var(--dial-muted)] uppercase">
              / {meta.name} · {mode}
            </span>
          </div>

          {theme === "rams" && (
            <span className="font-[family-name:var(--dial-font-mono)] text-[11px] font-semibold tracking-[0.12em] text-[var(--dial-muted)] uppercase">
              BRAUN · 1962
            </span>
          )}
          {theme === "field" && (
            <span className="font-[family-name:var(--dial-font-mono)] text-[11px] font-semibold tracking-[0.12em] text-[var(--dial-muted)] uppercase">
              CNC 6061 · OLED
            </span>
          )}
          {theme === "eurorack" && (
            <span className="font-[family-name:var(--dial-font-mono)] text-[11px] font-bold tracking-[0.12em] text-[var(--dial-accent)] uppercase">
              ±12V · 3U FACEPLATE
            </span>
          )}
          {theme === "avionics" && (
            <div className="flex items-center gap-2">
              <span aria-hidden="true" className="dial-hazard-stripe h-3 w-16 border border-black/40" />
              <Badge variant="warning">MFD READY</Badge>
            </div>
          )}
          {theme === "oscilloscope" && (
            <span className="font-[family-name:var(--dial-font-mono)] text-[11px] font-bold tracking-[0.12em] text-[var(--dial-accent)] uppercase">
              P31 BEAM · 10×8 DIV
            </span>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Badge variant="accent" dot>
            {copy.badge}
          </Badge>
          <Badge variant="outline">v2.4.0</Badge>
        </div>

        <h1 className="dial-display-title font-[family-name:var(--dial-font-display)] text-3xl font-bold tracking-tight text-[var(--dial-fg)] leading-[1.12] sm:text-[2.7rem]">
          {copy.title}
        </h1>

        <p className="max-w-xl text-sm text-[var(--dial-muted)] leading-relaxed sm:text-base">
          {copy.subtitle}
        </p>

        <div className="flex flex-wrap items-center gap-3 pt-1">
          <Button variant="primary" size="lg" led="active" onClick={onExploreStudios}>
            <SparkIcon size={16} />
            {copy.ctaPrimary}
          </Button>
          <Button variant="hardware" size="lg" onClick={onExploreComponents}>
            {copy.ctaSecondary}
          </Button>
        </div>

        {/* Working shadcn Registry Install Bar (Zero 404s!) */}
        <div className="flex flex-col gap-1.5 pt-1">
          <div className="dial-screen flex items-center justify-between gap-3 px-4 py-2.5 text-xs">
            <code className="break-all font-semibold leading-snug">
              <span className="opacity-55">$ </span>
              {INSTALL_CMD}
            </code>
            <button
              type="button"
              onClick={handleCopyInstall}
              className="dial-btn dial-focus-ring inline-flex shrink-0 cursor-pointer items-center gap-1 border border-[var(--dial-screen-fg)]/20 bg-[var(--dial-screen-fg)]/10 px-2.5 py-1 text-[11px] font-semibold transition-colors hover:bg-[var(--dial-screen-fg)]/20"
            >
              {copied ? <CheckIcon size={12} /> : <CopyIcon size={12} />}
              {copied ? "OK" : "COPY"}
            </button>
          </div>
          <span className="font-[family-name:var(--dial-font-mono)] text-[11px] text-[var(--dial-muted)]">
            {copy.installHint}
          </span>
        </div>

        {/* Calibrated Instrument Spec Bay */}
        <div className="grid grid-cols-2 gap-2.5 pt-1 sm:grid-cols-4">
          {specMetrics.map((m) => (
            <div key={m.code} className="dial-recessed flex flex-col gap-1 px-3 py-2.5">
              <div className="flex items-center justify-between font-[family-name:var(--dial-font-mono)] text-[11px] font-bold tracking-widest text-[var(--dial-muted)]">
                <span>{m.code}</span>
                <span className="h-1.5 w-1.5 rounded-full bg-[var(--dial-accent)]" />
              </div>
              <div className="dial-tabular font-[family-name:var(--dial-font-mono)] text-base font-bold text-[var(--dial-fg)] leading-none">
                {m.value}
              </div>
              <div className="text-[11px] font-medium text-[var(--dial-muted)] leading-snug">
                {m.label}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Right Interactive Playable Hardware Synth Bench */}
      <div className="lg:col-span-6">
        <HardwareRack
          title={copy.deckTitle}
          modelCode={meta.modelCode}
          status={
            arpRunning
              ? `ARP ${activePreset.bpm} BPM`
              : activeNote
                ? `NOTE ${activeNote}`
                : overdriveArmed
                  ? "OVERDRIVE"
                  : activePreset.label
          }
        >
          <div className="flex flex-col gap-3.5">
            {/* Instant 3-Second Hook: 4 Quick-Switch Patch Presets + Live PLAY ARP & CHORD */}
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="dial-recessed inline-flex flex-wrap gap-1 p-1" role="group" aria-label="Synth patch presets">
                {PATCH_PRESETS.map((preset) => (
                  <button
                    key={preset.id}
                    type="button"
                    aria-pressed={activePresetId === preset.id}
                    onClick={() => applyPreset(preset)}
                    className={`dial-btn dial-focus-ring cursor-pointer px-2 py-1 font-[family-name:var(--dial-font-mono)] text-[11px] font-bold uppercase transition-colors ${
                      activePresetId === preset.id
                        ? "border-[var(--dial-accent)] bg-[var(--dial-accent)] text-[var(--dial-accent-fg)]"
                        : "border-transparent bg-transparent text-[var(--dial-muted)] hover:text-[var(--dial-fg)]"
                    }`}
                  >
                    {preset.label}
                  </button>
                ))}
              </div>

              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  aria-pressed={chordMode}
                  onClick={() => {
                    playSound("click");
                    setChordMode((c) => !c);
                  }}
                  data-variant="hardware"
                  className={`dial-btn dial-tactile dial-focus-ring inline-flex h-8 cursor-pointer items-center gap-1 border px-2.5 font-[family-name:var(--dial-font-mono)] text-[11px] font-bold uppercase transition-colors ${
                    chordMode
                      ? "border-[var(--dial-accent-2)] bg-[var(--dial-accent-2)] text-[var(--dial-accent-fg)]"
                      : "border-[var(--dial-border-strong)] bg-[var(--dial-surface-elevated)] text-[var(--dial-fg)]"
                  }`}
                >
                  CHORD
                </button>
                <button
                  type="button"
                  aria-pressed={arpRunning}
                  onClick={() => {
                    playSound(arpRunning ? "toggle-off" : "toggle-on");
                    setArpRunning((r) => !r);
                  }}
                  data-variant={arpRunning ? "primary" : "hardware"}
                  className={`dial-btn dial-tactile dial-focus-ring inline-flex h-8 cursor-pointer items-center gap-1.5 border px-3 font-[family-name:var(--dial-font-mono)] text-[11px] font-bold uppercase transition-colors ${
                    arpRunning
                      ? "border-[var(--dial-accent)] bg-[var(--dial-accent)] text-[var(--dial-accent-fg)]"
                      : "border-[var(--dial-border-strong)] bg-[var(--dial-surface-elevated)] text-[var(--dial-fg)] hover:border-[var(--dial-accent)]"
                  }`}
                >
                  {arpRunning ? <StopIcon size={12} /> : <PlayIcon size={12} />}
                  <span>{arpRunning ? "STOP ARP" : "PLAY ARP"}</span>
                </button>
              </div>
            </div>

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
                  ? `${eraScreenLabel} · ARP ${arpStep + 1}/8 · ${activeNote ?? activePreset.label}`
                  : activeNote
                    ? `${eraScreenLabel} · ${activeNote}`
                    : eraScreenLabel
              }
              height={156}
            />

            {/* Waveform Bank + Readout */}
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="dial-recessed inline-flex flex-wrap gap-1 p-1">
                {WAVEFORMS.map((w) => (
                  <button
                    key={w}
                    type="button"
                    onClick={() => setWaveform(w)}
                    className={`dial-btn dial-focus-ring cursor-pointer px-2.5 py-1 font-[family-name:var(--dial-font-mono)] text-[11px] font-semibold uppercase transition-colors ${
                      waveform === w
                        ? "border-[var(--dial-accent)] bg-[var(--dial-accent)] text-[var(--dial-accent-fg)]"
                        : "border-transparent bg-transparent text-[var(--dial-muted)] hover:text-[var(--dial-fg)]"
                    }`}
                  >
                    {w}
                  </button>
                ))}
              </div>
              <SevenSegmentDisplay value={hzDisplay} unit="Hz" size="sm" />
            </div>

            {/* Playable 1-Octave Tactile Synth Keyboard (Mouse + Keyboard A..K / W E T Y U) */}
            <div className="dial-recessed flex flex-col gap-2 p-2.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="dial-etched">
                  PLAYABLE SYNTH KEYS (A–K / W·E·T·Y·U){chordMode ? " · TRIAD CHORD" : ""}
                </span>
                <span className="font-[family-name:var(--dial-font-mono)] text-[11px] font-bold text-[var(--dial-accent)]">
                  {arpRunning
                    ? `ARP ${activePreset.bpm} BPM · ${activeNote ?? "LOCK"}`
                    : activeNote
                      ? `PLAYING ${activeNote}`
                      : "CLICK KEYS OR PLAY ARP"}
                </span>
              </div>
              <div className="grid grid-cols-8 gap-1">
                {SYNTH_KEYS.filter((k) => !k.sharp).map((k) => {
                  const pressed = activeNote === k.note;
                  return (
                    <button
                      key={k.note}
                      type="button"
                      onPointerDown={() => playSynthKey(k)}
                      aria-label={`Play note ${k.note} (key ${k.keyChar})`}
                      data-variant="hardware"
                      className={`dial-btn dial-tactile dial-focus-ring flex h-14 cursor-pointer flex-col items-center justify-between border px-1 py-1.5 font-[family-name:var(--dial-font-mono)] text-[11px] font-bold transition-colors ${
                        pressed
                          ? "border-[var(--dial-accent)] bg-[var(--dial-accent)] text-[var(--dial-accent-fg)]"
                          : "border-[var(--dial-border-strong)] bg-[var(--dial-surface-elevated)] text-[var(--dial-fg)] hover:border-[var(--dial-accent)]"
                      }`}
                    >
                      <span className="opacity-70">{k.keyChar}</span>
                      <span>{k.note}</span>
                    </button>
                  );
                })}
              </div>
              <div className="grid grid-cols-5 gap-1">
                {SYNTH_KEYS.filter((k) => k.sharp).map((k) => {
                  const pressed = activeNote === k.note;
                  return (
                    <button
                      key={k.note}
                      type="button"
                      onPointerDown={() => playSynthKey(k)}
                      aria-label={`Play note ${k.note} (key ${k.keyChar})`}
                      className={`dial-btn dial-tactile dial-focus-ring flex h-8 cursor-pointer items-center justify-center gap-1 border font-[family-name:var(--dial-font-mono)] text-[11px] font-bold transition-colors ${
                        pressed
                          ? "border-[var(--dial-accent)] bg-[var(--dial-accent)] text-[var(--dial-accent-fg)]"
                          : "border-[var(--dial-border-strong)] bg-[var(--dial-screen-bg)] text-[var(--dial-screen-fg)] hover:border-[var(--dial-accent)]"
                      }`}
                    >
                      <span className="opacity-65">{k.keyChar}</span>
                      <span>{k.note}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Knobs + Guard Switch */}
            <div className="grid items-center gap-4 sm:grid-cols-12">
              <div className="flex flex-wrap items-center justify-around gap-3 sm:col-span-7">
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
                  min={0.15}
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

              <div className="flex items-center justify-center sm:col-span-5">
                <ToggleGuardSwitch
                  label="BOOST"
                  checked={overdriveArmed}
                  onCheckedChange={setOverdriveArmed}
                />
              </div>
            </div>

            <VuMeter
              value={vuLevel}
              rightValue={Math.max(10, vuLevel - 6)}
              mode="led"
              label="OUTPUT BUS"
            />

            <div className="flex flex-wrap items-center justify-between gap-2 pt-1 text-xs text-[var(--dial-muted)]">
              <div className="flex items-center gap-3">
                <LedIndicator on color="green" pulse={arpRunning} label="CLOCK" size="sm" />
                <LedIndicator on={overdriveArmed} color="red" pulse={overdriveArmed} label="CLIP" size="sm" />
              </div>
              <span>{copy.deckHint}</span>
            </div>
          </div>
        </HardwareRack>
      </div>
    </section>
  );
}
