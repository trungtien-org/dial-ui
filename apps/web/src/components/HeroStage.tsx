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
  useDial,
  type OscilloscopeWaveform,
} from "dial-ui";
import { CheckIcon, CopyIcon, SparkIcon } from "dial-ui/icons";
import type { CopyDict } from "../i18n";

const WAVEFORMS: OscilloscopeWaveform[] = ["sine", "fm", "sawtooth", "lissajous"];

export function HeroStage({
  copy,
  onExploreStudios,
  onExploreComponents,
}: {
  copy: CopyDict["hero"];
  onExploreStudios: () => void;
  onExploreComponents: () => void;
}) {
  const { theme, mode } = useDial();
  const meta = DIAL_THEME_META[theme];

  const [freq, setFreq] = React.useState(2.6);
  const [amp, setAmp] = React.useState(0.76);
  const [mod, setMod] = React.useState(0.32);
  const [waveform, setWaveform] = React.useState<OscilloscopeWaveform>("fm");
  const [overdriveArmed, setOverdriveArmed] = React.useState(false);
  const [copied, setCopied] = React.useState(false);

  const vuLevel = Math.min(98, Math.round(amp * 76 + (overdriveArmed ? 20 : 0) + mod * 12));
  const hzDisplay = (freq * 165.4).toFixed(1);

  const handleCopyInstall = async () => {
    try {
      await navigator.clipboard.writeText("npm install dial-ui");
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1500);
    } catch {
      // ignore
    }
  };

  const specMetrics = [
    { code: "CH-01", value: "5 × 2", label: copy.stats.themes },
    { code: "CH-02", value: "54", label: copy.stats.components },
    { code: "CH-03", value: "44", label: copy.stats.hardware },
    { code: "CH-04", value: "71", label: copy.stats.icons },
  ];

  return (
    <section className="grid items-start gap-7 lg:grid-cols-12">
      {/* Left Industrial Instrument Nameplate Console (Non-SaaS Faceplate) */}
      <div className="dial-panel dial-card relative flex flex-col gap-5 overflow-hidden p-5 sm:p-6 lg:col-span-6">
        {/* Era-specific Signature Accent Strip */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--dial-border)] pb-3">
          <div className="flex items-center gap-2.5">
            <span className="h-2.5 w-2.5 rounded-full bg-[var(--dial-accent)] shadow-[0_0_8px_var(--dial-accent)]" />
            <span className="font-[family-name:var(--dial-font-mono)] text-xs font-bold tracking-[0.14em] text-[var(--dial-fg)] uppercase">
              {meta.modelCode}
            </span>
            <span className="font-[family-name:var(--dial-font-mono)] text-[10px] font-semibold tracking-wider text-[var(--dial-muted)] uppercase">
              / {meta.name} · {mode}
            </span>
          </div>

          {theme === "rams" && (
            <span className="font-[family-name:var(--dial-font-mono)] text-[10px] font-semibold tracking-[0.12em] text-[var(--dial-muted)] uppercase">
              BRAUN · 1962
            </span>
          )}
          {theme === "field" && (
            <span className="font-[family-name:var(--dial-font-mono)] text-[10px] font-semibold tracking-[0.12em] text-[var(--dial-muted)] uppercase">
              CNC 6061 · OLED
            </span>
          )}
          {theme === "eurorack" && (
            <span className="font-[family-name:var(--dial-font-mono)] text-[10px] font-bold tracking-[0.12em] text-[var(--dial-accent)] uppercase">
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
            <span className="font-[family-name:var(--dial-font-mono)] text-[10px] font-bold tracking-[0.12em] text-[var(--dial-accent)] uppercase">
              P31 BEAM · 10×8 DIV
            </span>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Badge variant="accent" dot>
            {copy.badge}
          </Badge>
        </div>

        <h1 className="dial-display-title font-[family-name:var(--dial-font-display)] text-3xl font-bold tracking-tight text-[var(--dial-fg)] leading-[1.12] sm:text-[2.75rem]">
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

        {/* Recessed Hardware CLI Readout Bar */}
        <div className="flex flex-col gap-1.5 pt-1">
          <div className="dial-screen flex items-center justify-between gap-3 px-4 py-2.5 text-xs">
            <code className="truncate font-semibold">
              <span className="opacity-55">BUS$ </span>npm install dial-ui
            </code>
            <button
              type="button"
              onClick={handleCopyInstall}
              className="dial-btn inline-flex shrink-0 cursor-pointer items-center gap-1 border border-white/15 bg-white/10 px-2.5 py-1 text-[11px] font-semibold transition hover:bg-white/20"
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
              <div className="flex items-center justify-between font-[family-name:var(--dial-font-mono)] text-[9px] font-bold tracking-widest text-[var(--dial-muted)]">
                <span>{m.code}</span>
                <span className="h-1.5 w-1.5 rounded-full bg-[var(--dial-accent)]" />
              </div>
              <div className="dial-tabular font-[family-name:var(--dial-font-mono)] text-base font-bold text-[var(--dial-fg)] leading-none">
                {m.value}
              </div>
              <div className="text-[10px] font-medium text-[var(--dial-muted)] leading-snug">
                {m.label}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Right Interactive Hardware Bench */}
      <div className="lg:col-span-6">
        <HardwareRack
          title={copy.deckTitle}
          modelCode={meta.modelCode}
          status={overdriveArmed ? "OVERDRIVE" : "LOCKED"}
        >
          <div className="flex flex-col gap-4">
            <OscilloscopeCanvas
              waveform={waveform}
              frequency={overdriveArmed ? freq * 1.45 : freq}
              amplitude={overdriveArmed ? Math.min(0.98, amp + 0.16) : amp}
              modulation={overdriveArmed ? Math.min(1, mod + 0.35) : mod}
              secondaryTrace={overdriveArmed}
              label={overdriveArmed ? "CH1 + HARMONIC BOOST" : `CH1 · ${meta.modelCode}`}
              height={176}
            />

            {/* Waveform Bank + Readout */}
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="dial-recessed inline-flex flex-wrap gap-1 p-1">
                {WAVEFORMS.map((w) => (
                  <button
                    key={w}
                    type="button"
                    onClick={() => setWaveform(w)}
                    className={`dial-btn cursor-pointer px-2.5 py-1 font-[family-name:var(--dial-font-mono)] text-[11px] font-semibold uppercase transition ${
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

            {/* Knobs + Guard Switch + VU Meter */}
            <div className="grid items-center gap-4 sm:grid-cols-12">
              <div className="flex flex-wrap items-center justify-around gap-3 sm:col-span-7">
                <RotaryKnob
                  label="FREQ"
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
                <LedIndicator on color="green" label="CLOCK" size="sm" />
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
