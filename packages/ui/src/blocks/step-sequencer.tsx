/**
 * @registry
 * name="step-sequencer"
 * type="block"
 * title="StepSequencer"
 * description="Tactile 8-step or 16-step hardware drum/synth pattern sequencer with illuminated playhead and live Web Audio synth voice output."
 */

import * as React from "react";
import { PauseIcon, PlayIcon } from "../icons/DialIcon";
import { dialAudio } from "../lib/audio";
import { cn } from "../lib/cn";
import { useDial } from "../provider/DialProvider";

export interface StepSequencerProps {
  steps?: boolean[];
  defaultSteps?: boolean[];
  onStepsChange?: (steps: boolean[]) => void;
  bpm?: number;
  playing?: boolean;
  onPlayingChange?: (playing: boolean) => void;
  onStepTrigger?: (stepIndex: number, active: boolean) => void;
  waveform?: OscillatorType;
  cutoff?: number;
  resonance?: number;
  label?: string;
  className?: string;
}

const PENTATONIC_HZ = [220, 261.63, 293.66, 329.63, 392, 440, 523.25, 587.33];

export function StepSequencer({
  steps: controlledSteps,
  defaultSteps = [true, false, true, false, true, true, false, true],
  onStepsChange,
  bpm = 118,
  playing: controlledPlaying,
  onPlayingChange,
  onStepTrigger,
  waveform = "sawtooth",
  cutoff = 1800,
  resonance = 4,
  label = "STEP SEQUENCER",
  className,
}: StepSequencerProps) {
  const { sound, playSound } = useDial();
  const [uncontrolledSteps, setUncontrolledSteps] = React.useState<boolean[]>(defaultSteps);
  const [uncontrolledPlaying, setUncontrolledPlaying] = React.useState(false);
  const [currentStep, setCurrentStep] = React.useState(0);

  const steps = controlledSteps ?? uncontrolledSteps;
  const isPlaying = controlledPlaying ?? uncontrolledPlaying;

  const setPlaying = (next: boolean) => {
    if (controlledPlaying === undefined) setUncontrolledPlaying(next);
    onPlayingChange?.(next);
  };

  const toggleStep = (index: number) => {
    const next = steps.map((s, i) => (i === index ? !s : s));
    playSound("detent", (index + 1) / steps.length);
    if (controlledSteps === undefined) setUncontrolledSteps(next);
    onStepsChange?.(next);
  };

  React.useEffect(() => {
    if (!isPlaying) return;
    const intervalMs = Math.max(90, Math.round((60 / Math.max(40, bpm) / 2) * 1000));
    const timer = window.setInterval(() => {
      setCurrentStep((prev) => {
        const next = (prev + 1) % steps.length;
        const active = steps[next];
        if (active && sound) {
          dialAudio.playSynthTone({
            frequency: PENTATONIC_HZ[next % PENTATONIC_HZ.length],
            waveform,
            cutoff,
            resonance,
            duration: 0.16,
            volume: 0.12,
          });
        }
        onStepTrigger?.(next, active);
        return next;
      });
    }, intervalMs);
    return () => window.clearInterval(timer);
  }, [bpm, cutoff, isPlaying, onStepTrigger, resonance, sound, steps, waveform]);

  return (
    <div className={cn("dial-panel flex flex-col gap-3 p-3.5", className)}>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => {
              playSound("click");
              setPlaying(!isPlaying);
            }}
            aria-label={isPlaying ? "Pause sequencer" : "Play sequencer"}
            className={cn(
              "dial-tactile dial-focus-ring inline-flex h-8 items-center gap-1.5 rounded-[var(--dial-radius-sm)] border px-3 font-[family-name:var(--dial-font-mono)] text-xs font-semibold uppercase cursor-pointer",
              isPlaying
                ? "border-[var(--dial-accent)] bg-[var(--dial-accent)] text-[var(--dial-accent-fg)]"
                : "border-[var(--dial-border-strong)] bg-[var(--dial-surface-elevated)] text-[var(--dial-fg)]",
            )}
          >
            {isPlaying ? <PauseIcon size={13} /> : <PlayIcon size={13} />}
            <span>{isPlaying ? "RUN" : "PLAY"}</span>
          </button>
          <span className="dial-etched">{label}</span>
        </div>
        <span className="font-[family-name:var(--dial-font-mono)] text-xs font-semibold text-[var(--dial-fg)] dial-tabular">
          {bpm} BPM · STEP {String(currentStep + 1).padStart(2, "0")}
        </span>
      </div>

      <div className="grid grid-cols-4 gap-2 sm:grid-cols-8">
        {steps.map((active, idx) => {
          const isHead = isPlaying && idx === currentStep;
          return (
            <button
              key={idx}
              type="button"
              onClick={() => toggleStep(idx)}
              aria-pressed={active}
              aria-label={`Step ${idx + 1} ${active ? "active" : "inactive"}`}
              className={cn(
                "dial-tactile dial-focus-ring flex h-14 cursor-pointer flex-col items-center justify-between rounded-[var(--dial-radius-sm)] border p-2 transition-[transform,opacity,background-color,border-color,color,box-shadow]",
                active
                  ? "border-[var(--dial-accent)] bg-[var(--dial-surface-elevated)] shadow-[var(--dial-shadow)]"
                  : "border-[var(--dial-border)] bg-[var(--dial-recessed)]/70",
                isHead && "ring-2 ring-[var(--dial-accent)]",
              )}
            >
              <span
                aria-hidden="true"
                className={cn(
                  "h-2 w-5 rounded-full transition-[transform,opacity,background-color,border-color,color,box-shadow]",
                  active
                    ? isHead
                      ? "bg-[var(--dial-success)] shadow-[0_0_10px_var(--dial-success)]"
                      : "bg-[var(--dial-accent)] shadow-[0_0_8px_var(--dial-accent)]"
                    : isHead
                      ? "bg-[var(--dial-muted)]"
                      : "bg-[var(--dial-border-strong)]/45",
                )}
              />
              <span className="font-[family-name:var(--dial-font-mono)] text-[11px] font-semibold text-[var(--dial-muted)] dial-tabular">
                {String(idx + 1).padStart(2, "0")}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
