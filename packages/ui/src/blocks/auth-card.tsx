/**
 * @registry
 * name="auth-card"
 * type="block"
 * title="AuthCard"
 * description="Precision operator access console supporting Credentials and 6-digit Security PIN authentication tabs with status LED feedback."
 * dependencies="clsx,tailwind-merge"
 */

import * as React from "react";
import { LockIcon, UnlockIcon } from "../icons/DialIcon";
import { cn } from "../lib/cn";
import { useDial } from "../provider/DialProvider";
import { OtpInput } from "../components/otp-input";

export interface AuthCardProps extends React.HTMLAttributes<HTMLDivElement> {
  onAuthenticated?: (mode: "password" | "pin") => void;
}

export function AuthCard({ onAuthenticated, className, ...props }: AuthCardProps) {
  const { playSound } = useDial();
  const [mode, setMode] = React.useState<"password" | "pin">("password");
  const [email, setEmail] = React.useState("operator@dial-ui.dev");
  const [password, setPassword] = React.useState("dial-demo-key");
  const [pin, setPin] = React.useState("482910");
  const [unlocked, setUnlocked] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (unlocked) {
      playSound("toggle-off");
      setUnlocked(false);
      setError(null);
      return;
    }
    if (mode === "password") {
      const trimmedEmail = email.trim();
      if (!trimmedEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
        playSound("click");
        setError("Enter a valid demo operator email (e.g. operator@dial-ui.dev).");
        return;
      }
      if (password.trim().length < 4) {
        playSound("click");
        setError("Passkey must be at least 4 characters.");
        return;
      }
    } else if (pin.replace(/\D/g, "").length < 6) {
      playSound("click");
      setError("Enter all 6 numeric PIN digits to unlock.");
      return;
    }

    setError(null);
    playSound("toggle-on");
    setUnlocked(true);
    onAuthenticated?.(mode);
  };

  return (
    <div className={cn("dial-panel mx-auto w-full max-w-sm p-5", className)} {...props}>
      <div className="mb-4 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span
            className={cn(
              "flex h-8 w-8 items-center justify-center rounded-[var(--dial-radius-sm)] border",
              unlocked
                ? "border-[var(--dial-success)] bg-[var(--dial-success)] text-white"
                : "border-[var(--dial-border-strong)] bg-[var(--dial-recessed)] text-[var(--dial-accent)]",
            )}
          >
            {unlocked ? <UnlockIcon size={16} /> : <LockIcon size={16} />}
          </span>
          <div>
            <div className="font-[family-name:var(--dial-font-display)] text-sm font-bold text-[var(--dial-fg)]">
              Operator Console
            </div>
            <div className="dial-etched text-[11px]">
              {unlocked ? "LOCAL DEMO UNLOCKED" : "LOCAL DEMO AUTH"}
            </div>
          </div>
        </div>
      </div>

      <div className="dial-recessed mb-4 grid grid-cols-2 p-0.5">
        {(["password", "pin"] as const).map((tab) => (
          <button
            key={tab}
            type="button"
            onClick={() => {
              playSound("click");
              setMode(tab);
              setUnlocked(false);
              setError(null);
            }}
            className={cn(
              "cursor-pointer rounded-[var(--dial-radius-sm)] py-1.5 font-[family-name:var(--dial-font-mono)] text-[11px] font-bold uppercase",
              mode === tab
                ? "bg-[var(--dial-accent)] text-[var(--dial-accent-fg)]"
                : "text-[var(--dial-muted)]",
            )}
          >
            {tab === "password" ? "CREDENTIAL" : "PIN KEYPAD"}
          </button>
        ))}
      </div>

      <form noValidate onSubmit={submit} className="flex flex-col gap-3">
        {mode === "password" ? (
          <>
            <div className="flex flex-col gap-1">
              <label className="dial-etched">OPERATOR ID</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="dial-recessed h-9 px-3 text-xs text-[var(--dial-fg)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--dial-accent)] focus:border-[var(--dial-accent)]"
              />
            </div>
            <div className="flex flex-col gap-1">
              <label className="dial-etched">PASSKEY</label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="dial-recessed h-9 px-3 text-xs text-[var(--dial-fg)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--dial-accent)] focus:border-[var(--dial-accent)]"
              />
            </div>
          </>
        ) : (
          <div className="flex flex-col items-center gap-2 py-2">
            <span className="dial-etched">ENTER 6-DIGIT SECURITY PIN</span>
            <OtpInput length={6} value={pin} onChange={setPin} />
          </div>
        )}

        {error && (
          <div
            role="alert"
            className="rounded-[var(--dial-radius-sm)] border border-[var(--dial-danger)]/60 bg-[var(--dial-danger)]/10 px-2.5 py-1.5 text-xs text-[var(--dial-danger)]"
          >
            {error}
          </div>
        )}

        <button
          type="submit"
          className="dial-tactile dial-focus-ring mt-1 h-9 w-full cursor-pointer rounded-[var(--dial-radius-sm)] bg-[var(--dial-accent)] font-[family-name:var(--dial-font-mono)] text-xs font-bold tracking-wider text-[var(--dial-accent-fg)] uppercase"
        >
          {unlocked ? "LOCK SESSION" : "ENGAGE ACCESS"}
        </button>
      </form>
    </div>
  );
}
