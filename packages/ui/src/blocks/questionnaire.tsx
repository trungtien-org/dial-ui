/**
 * @registry
 * name="questionnaire"
 * type="block"
 * title="Questionnaire"
 * description="Multi-step hardware calibration and configuration wizard with step progress meter, tactile option cards, and summary confirmation."
 * dependencies="clsx,tailwind-merge"
 */

import * as React from "react";
import { CheckIcon } from "../icons/DialIcon";
import { cn } from "../lib/cn";
import { useDial } from "../provider/DialProvider";

export interface QuestionStep {
  id: string;
  question: string;
  options: Array<{ value: string; label: string; spec: string }>;
}

export interface QuestionnaireProps extends React.HTMLAttributes<HTMLDivElement> {
  steps?: QuestionStep[];
  onComplete?: (answers: Record<string, string>) => void;
}

const DEFAULT_STEPS: QuestionStep[] = [
  {
    id: "chassis",
    question: "Select target hardware aesthetic:",
    options: [
      { value: "rams", label: "Dieter Rams / Braun", spec: "Warm matte aluminum & dot grilles" },
      { value: "eurorack", label: "Eurorack 3U Synth", spec: "Brushed faceplates & patch cables" },
      { value: "avionics", label: "Glass Cockpit MFD", spec: "Guarded switches & NVIS emerald" },
    ],
  },
  {
    id: "audio",
    question: "Choose tactile Web Audio response:",
    options: [
      { value: "crisp", label: "Crisp Mechanical Detent", spec: "15ms filtered impulse click" },
      { value: "heavy", label: "Heavy Toggle Clack", spec: "32ms damped metallic resonance" },
      { value: "silent", label: "Silent Studio Mode", spec: "Visual feedback only" },
    ],
  },
  {
    id: "distribution",
    question: "Preferred integration channel:",
    options: [
      { value: "npm", label: "Standalone npm Package", spec: "npm install dial-ui" },
      { value: "registry", label: "shadcn Registry JSON", spec: "npx @dial-ui/cli add" },
    ],
  },
];

export function Questionnaire({
  steps = DEFAULT_STEPS,
  onComplete,
  className,
  ...props
}: QuestionnaireProps) {
  const { playSound } = useDial();
  const [stepIdx, setStepIdx] = React.useState(0);
  const [answers, setAnswers] = React.useState<Record<string, string>>({});
  const [done, setDone] = React.useState(false);

  const current = steps[stepIdx];
  const pct = done ? 100 : Math.round(((stepIdx + 1) / Math.max(1, steps.length)) * 100);

  return (
    <div className={cn("dial-panel flex flex-col gap-3.5 p-4", className)} {...props}>
      <div className="flex items-center justify-between gap-2">
        <span className="dial-etched">
          CALIBRATION WIZARD · {done ? "LOCKED" : `STEP ${stepIdx + 1}/${steps.length}`}
        </span>
        <span className="dial-tabular font-[family-name:var(--dial-font-mono)] text-[11px] font-bold text-[var(--dial-accent)]">
          {pct}%
        </span>
      </div>

      <div className="h-1.5 w-full overflow-hidden rounded-full bg-[var(--dial-track-bg)]">
        <div
          className="h-full rounded-full bg-[var(--dial-accent)] transition-[transform,opacity,background-color,border-color,color,box-shadow]"
          style={{ width: `${pct}%` }}
        />
      </div>

      {done ? (
        <div className="dial-screen flex flex-col gap-2 p-3 text-xs">
          <div className="flex items-center gap-1.5 font-bold text-[var(--dial-screen-accent)]">
            <CheckIcon size={14} /> PROFILE CONFIGURED
          </div>
          {Object.entries(answers).map(([k, v]) => (
            <div key={k} className="flex justify-between opacity-85">
              <span className="uppercase">{k}:</span>
              <span className="font-bold">{v}</span>
            </div>
          ))}
          <button
            type="button"
            onClick={() => {
              playSound("click");
              setDone(false);
              setStepIdx(0);
            }}
            className="mt-1 w-fit cursor-pointer rounded bg-[var(--dial-screen-fg)]/10 px-2.5 py-1 text-[11px] font-bold hover:bg-[var(--dial-screen-fg)]/20"
          >
            RECALIBRATE
          </button>
        </div>
      ) : (
        current && (
          <div className="flex flex-col gap-2.5">
            <div className="text-sm font-semibold text-[var(--dial-fg)]">{current.question}</div>
            <div className="flex flex-col gap-1.5">
              {current.options.map((opt) => {
                const picked = answers[current.id] === opt.value;
                return (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => {
                      playSound("detent", 0.65);
                      setAnswers((prev) => ({ ...prev, [current.id]: opt.value }));
                    }}
                    className={cn(
                      "dial-recessed flex cursor-pointer items-center justify-between gap-2 px-3 py-2 text-left transition",
                      picked && "border-[var(--dial-accent)] bg-[var(--dial-surface-elevated)]",
                    )}
                  >
                    <div>
                      <div className="text-xs font-semibold text-[var(--dial-fg)]">{opt.label}</div>
                      <div className="text-[11px] text-[var(--dial-muted)]">{opt.spec}</div>
                    </div>
                    <span
                      className={cn(
                        "h-3 w-3 rounded-full border",
                        picked
                          ? "border-[var(--dial-accent)] bg-[var(--dial-accent)]"
                          : "border-[var(--dial-border-strong)]",
                      )}
                    />
                  </button>
                );
              })}
            </div>

            <div className="flex items-center justify-between pt-1">
              <button
                type="button"
                disabled={stepIdx === 0}
                onClick={() => setStepIdx((i) => Math.max(0, i - 1))}
                className="cursor-pointer font-[family-name:var(--dial-font-mono)] text-xs text-[var(--dial-muted)] disabled:opacity-35"
              >
                ← PREV
              </button>
              <button
                type="button"
                disabled={!answers[current.id]}
                onClick={() => {
                  playSound("toggle-on");
                  if (stepIdx < steps.length - 1) {
                    setStepIdx((i) => i + 1);
                  } else {
                    setDone(true);
                    onComplete?.(answers);
                  }
                }}
                className="dial-tactile cursor-pointer rounded-[var(--dial-radius-sm)] bg-[var(--dial-accent)] px-3.5 py-1.5 font-[family-name:var(--dial-font-mono)] text-xs font-bold text-[var(--dial-accent-fg)] disabled:opacity-40"
              >
                {stepIdx === steps.length - 1 ? "LOCK PROFILE" : "NEXT →"}
              </button>
            </div>
          </div>
        )
      )}
    </div>
  );
}
