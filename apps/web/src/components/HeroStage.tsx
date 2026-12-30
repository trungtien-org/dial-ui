import * as React from "react";
import {
  Button,
  CopyField,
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
import { PlayIcon, SparkIcon, StopIcon } from "dial-ui/icons";
import { INVENTORY_STATS } from "../catalog/stats";
import type { CopyDict, Lang } from "../i18n";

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
    if (!arpRunning) {
      const firstNote = NOTE_BY_NAME.get(preset.arpPattern[0]);
      if (firstNote) playSynthKey(firstNote, preset.chord);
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

  const vuLevel = Math.min(
    99,
    Math.round(amp * 66 + (overdriveArmed ? 18 : 0) + mod * 10 + noteImpulse),
  );
  const hzDisplay = (activeHz ?? freq * 165.4).toFixed(1);

  const eraScreenLabel =
    theme === "field"
      ? "OLED · OP-1 SYNTH"
      : theme === "rams"
        ? "BRAUN SK-4 · MONITOR"
        : theme === "eurorack"
          ? "3U VCO/VCF · BUS"
          : theme === "avionics"
            ? "MFD · SIGNAL VECTOR"
            : "TEK 2465 · P31 SCOPE";

  return (
    <section className="grid grid-cols-1 items-start gap-4 sm:gap-6 lg:grid-cols-12 lg:gap-8">
      {/* Top-Left Editorial Copy & Primary CTAs (kept compact so Synth + PLAY ARP stay above fold on 320/390 mobile) */}
      <div className="flex min-w-0 flex-col gap-2.5 sm:gap-4 lg:col-span-5 lg:gap-5 lg:pt-2">
        <p className="font-[family-name:var(--dial-font-mono)] text-xs font-semibold tracking-[0.04em] text-[var(--dial-accent)]">
          {copy.eyebrow}
        </p>

        <h1 className="dial-display-title font-[family-name:var(--dial-font-display)] text-2xl font-bold tracking-tight text-[var(--dial-fg)] leading-[1.12] sm:text-4xl lg:text-[2.65rem]">
          {copy.title}
        </h1>

        <p className="max-w-lg text-sm text-[var(--dial-muted)] leading-relaxed sm:text-base">
          {copy.subtitle}
        </p>

        <div className="flex flex-wrap items-center gap-2 pt-0.5 sm:gap-2.5">
          <Button variant="primary" size="md" led="active" onClick={onExploreComponents}>
            {copy.ctaPrimary} ({INVENTORY_STATS.liveShowcaseCount})
          </Button>
          <Button variant="hardware" size="md" onClick={onExploreStudios}>
            <SparkIcon size={15} />
            {copy.ctaSecondary}
          </Button>
        </div>

        {/* Desktop Install + Truthful Registry Breakdown (hidden on mobile above synth, shown below synth on mobile) */}
        <div className="hidden flex-col gap-4 border-t border-[var(--dial-border)] pt-5 lg:flex">
          <div className="flex flex-col gap-1.5">
            <CopyField screen label="$" value={INSTALL_CMD} />
            <span className="text-xs text-[var(--dial-muted)] leading-relaxed">
              {copy.installHint}
            </span>
          </div>

          <dl className="grid grid-cols-2 gap-x-4 gap-y-2.5 text-xs">
            <div className="flex flex-col gap-0.5">
              <dt className="text-[var(--dial-muted)]">
                {lang === "vi" ? "Mục Registry" : "Registry Items"}
              </dt>
              <dd className="dial-tabular font-[family-name:var(--dial-font-mono)] text-sm font-bold text-[var(--dial-fg)]">
                {INVENTORY_STATS.totalRegistryItems}{" "}
                <span className="text-xs font-normal text-[var(--dial-muted)]">
                  ({INVENTORY_STATS.liveShowcaseCount} live + {INVENTORY_STATS.styleFoundationCount} CSS)
                </span>
              </dd>
            </div>
            <div className="flex flex-col gap-0.5">
              <dt className="text-[var(--dial-muted)]">
                {lang === "vi" ? "Nền tảng / UI / Khối" : "Foundation / UI / Blocks"}
              </dt>
              <dd className="dial-tabular font-[family-name:var(--dial-font-mono)] text-sm font-bold text-[var(--dial-fg)]">
                {INVENTORY_STATS.foundationCount} · {INVENTORY_STATS.uiComponentsCount} · {INVENTORY_STATS.blocksCount}
              </dd>
            </div>
            <div className="flex flex-col gap-0.5">
              <dt className="text-[var(--dial-muted)]">
                {lang === "vi" ? "Icon & Phòng Lab" : "Icons & Studios"}
              </dt>
              <dd className="dial-tabular font-[family-name:var(--dial-font-mono)] text-sm font-bold text-[var(--dial-fg)]">
                {INVENTORY_STATS.iconsCount} SVG · {INVENTORY_STATS.studiosCount} Studios · {INVENTORY_STATS.templatesCount} Apps
              </dd>
            </div>
            <div className="flex flex-col gap-0.5">
              <dt className="text-[var(--dial-muted)]">
                {lang === "vi" ? "Kỷ nguyên hiện tại" : "Active Era"}
              </dt>
              <dd className="font-[family-name:var(--dial-font-mono)] text-sm font-bold text-[var(--dial-fg)]">
                {meta.name} · {meta.modelCode}
              </dd>
            </div>
          </dl>
          <p className="text-xs text-[var(--dial-muted)] leading-relaxed">
            {copy.inventoryNote}
          </p>
        </div>
      </div>

      {/* Right (and Mobile Above-the-Fold!) Playable Hardware Synth Bench */}
      <div className="min-w-0 lg:col-span-7">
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
          <div className="flex flex-col gap-3">
            {/* Instant 3-Second Hook: Prominent PLAY ARP + CHORD + Touch-Friendly Patch Presets */}
            <div className="flex flex-col gap-2 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between">
              <div className="flex items-center gap-2 sm:order-2">
                <button
                  type="button"
                  aria-pressed={arpRunning}
                  onClick={() => {
                    playSound(arpRunning ? "toggle-off" : "toggle-on");
                    setArpRunning((r) => !r);
                  }}
                  data-variant={arpRunning ? "primary" : "hardware"}
                  className={`dial-btn dial-tactile dial-hit-44 dial-focus-ring inline-flex h-9 flex-1 cursor-pointer items-center justify-center gap-1.5 border px-3 font-[family-name:var(--dial-font-mono)] text-xs font-bold uppercase transition-colors sm:flex-initial ${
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
                  data-variant="hardware"
                  className={`dial-btn dial-tactile dial-hit-44 dial-focus-ring inline-flex h-9 cursor-pointer items-center justify-center gap-1 border px-3 font-[family-name:var(--dial-font-mono)] text-xs font-bold uppercase transition-colors ${
                    chordMode
                      ? "border-[var(--dial-accent-2)] bg-[var(--dial-accent-2)] text-[var(--dial-accent-fg)]"
                      : "border-[var(--dial-border-strong)] bg-[var(--dial-surface-elevated)] text-[var(--dial-fg)]"
                  }`}
                >
                  {copy.chord}
                </button>
              </div>

              <div
                className="dial-recessed grid grid-cols-2 gap-1 p-1 sm:order-1 sm:inline-flex sm:flex-wrap"
                role="group"
                aria-label="Synth patch presets"
              >
                {PATCH_PRESETS.map((preset) => (
                  <button
                    key={preset.id}
                    type="button"
                    aria-pressed={activePresetId === preset.id}
                    onClick={() => applyPreset(preset)}
                    className={`dial-btn dial-hit-44 dial-focus-ring min-h-[36px] cursor-pointer px-2.5 py-1.5 font-[family-name:var(--dial-font-mono)] text-[11px] font-bold uppercase transition-colors ${
                      activePresetId === preset.id
                        ? "border-[var(--dial-accent)] bg-[var(--dial-accent)] text-[var(--dial-accent-fg)]"
                        : "border-transparent bg-transparent text-[var(--dial-muted)] hover:text-[var(--dial-fg)]"
                    }`}
                  >
                    {preset.label}
                  </button>
                ))}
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
              height={144}
            />

            {/* Waveform Bank + Frequency Readout */}
            <div className="flex flex-wrap items-center justify-between gap-2.5">
              <div className="dial-recessed inline-flex flex-wrap gap-1 p-1">
                {WAVEFORMS.map((w) => (
                  <button
                    key={w}
                    type="button"
                    onClick={() => setWaveform(w)}
                    className={`dial-btn dial-focus-ring cursor-pointer px-2 py-1 font-[family-name:var(--dial-font-mono)] text-[11px] font-semibold uppercase transition-colors ${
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

            {/* Playable 1-Octave Tactile Synth Keyboard */}
            <div className="dial-recessed flex flex-col gap-1.5 p-2">
              <div className="flex flex-wrap items-center justify-between gap-1.5">
                <span className="font-[family-name:var(--dial-font-mono)] text-[11px] font-semibold text-[var(--dial-muted)]">
                  {copy.keysLabel}
                </span>
                <span className="font-[family-name:var(--dial-font-mono)] text-[11px] font-bold text-[var(--dial-accent)]">
                  {arpRunning
                    ? `ARP ${activePreset.bpm} BPM · ${activeNote ?? "LOCK"}`
                    : activeNote
                      ? `${activeNote} · ${hzDisplay} Hz`
                      : copy.keysIdle}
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
                      className={`dial-btn dial-tactile dial-focus-ring flex h-12 min-w-0 cursor-pointer flex-col items-center justify-between border px-0.5 py-1 font-[family-name:var(--dial-font-mono)] text-[11px] font-bold transition-colors sm:h-14 ${
                        pressed
                          ? "border-[var(--dial-accent)] bg-[var(--dial-accent)] text-[var(--dial-accent-fg)]"
                          : "border-[var(--dial-border-strong)] bg-[var(--dial-surface-elevated)] text-[var(--dial-fg)] hover:border-[var(--dial-accent)]"
                      }`}
                    >
                      <span className="hidden opacity-70 sm:inline">{k.keyChar}</span>
                      <span className="truncate">{k.note}</span>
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
                      className={`dial-btn dial-tactile dial-focus-ring flex h-8 min-w-0 cursor-pointer items-center justify-center gap-1 border px-1 font-[family-name:var(--dial-font-mono)] text-[11px] font-bold transition-colors ${
                        pressed
                          ? "border-[var(--dial-accent)] bg-[var(--dial-accent)] text-[var(--dial-accent-fg)]"
                          : "border-[var(--dial-border-strong)] bg-[var(--dial-screen-bg)] text-[var(--dial-screen-fg)] hover:border-[var(--dial-accent)]"
                      }`}
                    >
                      <span className="hidden opacity-65 sm:inline">{k.keyChar}</span>
                      <span className="truncate">{k.note}</span>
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

            <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[var(--dial-muted)]">
              <div className="flex items-center gap-3">
                <LedIndicator on color="green" pulse={arpRunning} label="CLOCK" size="sm" />
                <LedIndicator on={overdriveArmed} color="red" pulse={overdriveArmed} label="CLIP" size="sm" />
              </div>
              <span>{copy.deckHint}</span>
            </div>
          </div>
        </HardwareRack>
      </div>

      {/* Mobile-only Install Bar & Real Inventory Summary (positioned cleanly below the playable synth) */}
      <div className="flex min-w-0 flex-col gap-3 border-t border-[var(--dial-border)] pt-4 lg:hidden">
        <CopyField screen label="$" value={INSTALL_CMD} />
        <p className="text-xs text-[var(--dial-muted)] leading-relaxed">
          {INVENTORY_STATS.totalRegistryItems}{" "}
          {lang === "vi" ? "mục registry" : "registry items"}:{" "}
          {INVENTORY_STATS.foundationCount}{" "}
          {lang === "vi" ? "nền tảng" : "foundation"} ·{" "}
          {INVENTORY_STATS.uiComponentsCount} UI ·{" "}
          {INVENTORY_STATS.blocksCount}{" "}
          {lang === "vi" ? "khối" : "blocks"} ·{" "}
          {INVENTORY_STATS.iconsCount} SVG icons.{" "}
          {copy.inventoryNote}
        </p>
      </div>
    </section>
  );
}
