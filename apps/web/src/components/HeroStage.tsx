import * as React from "react";
import {
  Badge,
  Button,
  HardwareRack,
  LedIndicator,
  OscilloscopeCanvas,
  RotaryKnob,
  SevenSegmentDisplay,
  ToggleGuardSwitch,
  VuMeter,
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

  return (
    <section className="grid items-start gap-8 lg:grid-cols-12">
      {/* Left Narrative Column */}
      <div className="flex flex-col gap-5 lg:col-span-6">
        <div className="flex flex-wrap items-center gap-2">
          <Badge variant="accent" dot>
            {copy.badge}
          </Badge>
        </div>

        <h1 className="font-[family-name:var(--dial-font-display)] text-3xl font-bold tracking-tight text-[var(--dial-fg)] leading-[1.12] sm:text-5xl">
          {copy.title}
        </h1>

        <p className="max-w-xl text-base text-[var(--dial-muted)] leading-relaxed">
          {copy.subtitle}
        </p>

        <div className="flex flex-wrap items-center gap-3 pt-1">
          <Button variant="primary" size="lg" led="active" onClick={onExploreStudios}>
            <SparkIcon size={16} />
            {copy.ctaPrimary}
          </Button>
          <Button variant="secondary" size="lg" onClick={onExploreComponents}>
            {copy.ctaSecondary}
          </Button>
        </div>

        {/* Copyable Quick Install Bar */}
        <div className="flex flex-col gap-1.5 pt-1">
          <div className="dial-screen flex items-center justify-between gap-3 px-4 py-2.5 text-xs">
            <code className="truncate font-semibold">
              <span className="opacity-50">$ </span>npm install dial-ui
            </code>
            <button
              type="button"
              onClick={handleCopyInstall}
              className="inline-flex shrink-0 cursor-pointer items-center gap-1 rounded bg-white/10 px-2.5 py-1 text-[11px] font-semibold transition hover:bg-white/20"
            >
              {copied ? <CheckIcon size={12} /> : <CopyIcon size={12} />}
              {copied ? "OK" : "COPY"}
            </button>
          </div>
          <span className="text-xs text-[var(--dial-muted)]">{copy.installHint}</span>
        </div>

        {/* Spec Strip */}
        <div className="grid grid-cols-2 gap-2.5 pt-2 sm:grid-cols-4">
          {Object.values(copy.stats).map((stat) => (
            <div key={stat} className="dial-panel px-3 py-2.5">
              <div className="font-[family-name:var(--dial-font-mono)] text-[11px] font-semibold text-[var(--dial-fg)] leading-snug">
                {stat}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Right Interactive Hardware Bench */}
      <div className="lg:col-span-6">
        <HardwareRack
          title={copy.deckTitle}
          modelCode="24-BIT VECTOR"
          status={overdriveArmed ? "OVERDRIVE" : "LOCKED"}
        >
          <div className="flex flex-col gap-4">
            <OscilloscopeCanvas
              waveform={waveform}
              frequency={overdriveArmed ? freq * 1.45 : freq}
              amplitude={overdriveArmed ? Math.min(0.98, amp + 0.16) : amp}
              modulation={overdriveArmed ? Math.min(1, mod + 0.35) : mod}
              secondaryTrace={overdriveArmed}
              label={overdriveArmed ? "CH1 + HARMONIC BOOST" : "CH1 · PRIMARY BEAM"}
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
                    className={`cursor-pointer rounded-[var(--dial-radius-sm)] px-2.5 py-1 font-[family-name:var(--dial-font-mono)] text-[11px] font-semibold uppercase transition ${
                      waveform === w
                        ? "bg-[var(--dial-accent)] text-[var(--dial-accent-fg)]"
                        : "text-[var(--dial-muted)] hover:text-[var(--dial-fg)]"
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
