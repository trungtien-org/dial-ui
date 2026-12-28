/**
 * @registry
 * name="otp-input"
 * type="ui"
 * title="OtpInput"
 * description="6-slot precision security keypad PIN/OTP input supporting paste distribution, arrow navigation, and masked entry."
 * dependencies="clsx,tailwind-merge"
 */

import * as React from "react";
import { cn } from "../lib/cn";
import { useDial } from "../provider/DialProvider";

export interface OtpInputProps {
  length?: number;
  value?: string;
  defaultValue?: string;
  onChange?: (value: string) => void;
  onComplete?: (value: string) => void;
  masked?: boolean;
  className?: string;
}

export function OtpInput({
  length = 6,
  value: controlled,
  defaultValue = "",
  onChange,
  onComplete,
  masked = false,
  className,
}: OtpInputProps) {
  const { playSound } = useDial();
  const [internal, setInternal] = React.useState(defaultValue.slice(0, length));
  const refs = React.useRef<Array<HTMLInputElement | null>>([]);
  const val = controlled !== undefined ? controlled : internal;

  const commit = (next: string) => {
    const clean = next.replace(/[^0-9A-Za-z]/g, "").slice(0, length);
    if (controlled === undefined) setInternal(clean);
    onChange?.(clean);
    if (clean.length === length) {
      playSound("toggle-on");
      onComplete?.(clean);
    }
  };

  const chars = Array.from({ length }, (_, i) => val[i] ?? "");

  return (
    <div
      role="group"
      aria-label="Security PIN input"
      className={cn("inline-flex max-w-full flex-wrap items-center gap-1.5 sm:gap-2", className)}
    >
      {chars.map((char, idx) => (
        <input
          key={idx}
          ref={(el) => {
            refs.current[idx] = el;
          }}
          type={masked ? "password" : "text"}
          inputMode="numeric"
          maxLength={1}
          value={char}
          aria-label={`Digit ${idx + 1} of ${length}`}
          onChange={(e) => {
            const c = e.target.value.slice(-1);
            if (!c) return;
            playSound("detent", (idx + 1) / length);
            const nextArr = [...chars];
            nextArr[idx] = c;
            commit(nextArr.join(""));
            if (idx < length - 1) refs.current[idx + 1]?.focus();
          }}
          onKeyDown={(e) => {
            if (e.key === "Backspace") {
              e.preventDefault();
              playSound("click");
              const nextArr = [...chars];
              if (nextArr[idx]) {
                nextArr[idx] = "";
                commit(nextArr.join(""));
              } else if (idx > 0) {
                nextArr[idx - 1] = "";
                commit(nextArr.join(""));
                refs.current[idx - 1]?.focus();
              }
            } else if (e.key === "ArrowLeft" && idx > 0) {
              refs.current[idx - 1]?.focus();
            } else if (e.key === "ArrowRight" && idx < length - 1) {
              refs.current[idx + 1]?.focus();
            }
          }}
          onPaste={(e) => {
            e.preventDefault();
            const pasted = e.clipboardData.getData("text").trim();
            if (pasted) {
              playSound("detent", 0.9);
              commit(pasted);
              const focusIdx = Math.min(length - 1, pasted.length);
              refs.current[focusIdx]?.focus();
            }
          }}
          className={cn(
            "dial-screen dial-focus-ring dial-tabular h-10 w-9 text-center text-base font-bold transition focus:border-[var(--dial-accent)] sm:h-11 sm:w-10",
            char && "border-[var(--dial-accent)]",
          )}
        />
      ))}
    </div>
  );
}
