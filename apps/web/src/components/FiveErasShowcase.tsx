import * as React from "react";
import {
  DIAL_THEME_META,
  DialProvider,
  RotaryKnob,
  useDial,
  type DialTheme,
} from "dial-ui";
import type { CopyDict, Lang } from "../i18n";

function CornerScrew({ className }: { className?: string }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 14 14"
      className={`pointer-events-none absolute h-3.5 w-3.5 ${className ?? ""}`}
    >
      <circle cx="7" cy="7" r="5.6" fill="var(--dial-border-strong)" stroke="var(--dial-muted)" strokeWidth="1" />
      <circle cx="7" cy="7" r="3.2" fill="var(--dial-surface)" />
      <line
        x1="4.1"
        y1="9.9"
        x2="9.9"
        y2="4.1"
        stroke="var(--dial-recessed)"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
    </svg>
  );
}

function HudBracket({ corner }: { corner: "tl" | "tr" | "bl" | "br" }) {
  const pos =
    corner === "tl"
      ? "top-1.5 left-1.5"
      : corner === "tr"
        ? "top-1.5 right-1.5"
        : corner === "bl"
          ? "bottom-1.5 left-1.5"
          : "bottom-1.5 right-1.5";
  const d =
    corner === "tl"
      ? "M1 12V1h11"
      : corner === "tr"
        ? "M2 1h11v11"
        : corner === "bl"
          ? "M1 2v11h11"
          : "M13 2v11H2";

  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 14 14"
      className={`pointer-events-none absolute h-3.5 w-3.5 ${pos}`}
    >
      <path d={d} fill="none" stroke="var(--dial-accent)" strokeWidth="2" />
    </svg>
  );
}

export function FiveErasShowcase({
  copy,
  lang,
}: {
  copy: CopyDict["eras"];
  lang: Lang;
}) {
  const { theme: activeTheme, setTheme, setMode, playSound } = useDial();

  // Interactive miniature state for each of the 5 bespoke hardware machines
  const [ramsKey, setRamsKey] = React.useState("104.5");
  const [fieldEncoder, setFieldEncoder] = React.useState([72, 48, 64, 86]);
  const [euroCableB, setEuroCableB] = React.useState(false);
  const [avionicsArmed, setAvionicsArmed] = React.useState(true);
  const [cautionAck, setCautionAck] = React.useState(false);
  const [scopeMode, setScopeMode] = React.useState<"fm" | "xy" | "ch2">("fm");

  const activateEra = (eraId: DialTheme, idx: number) => {
    const meta = DIAL_THEME_META[eraId];
    playSound("detent", (idx + 1) / 5);
    setTheme(eraId);
    setMode(meta.nativeMode);
  };

  const et66Buttons = [
    { label: "7", val: "088.3", bg: "var(--dial-surface-elevated)", fg: "var(--dial-fg)", border: "var(--dial-border-strong)" },
    { label: "8", val: "092.7", bg: "var(--dial-surface-elevated)", fg: "var(--dial-fg)", border: "var(--dial-border-strong)" },
    { label: "9", val: "098.1", bg: "var(--dial-surface-elevated)", fg: "var(--dial-fg)", border: "var(--dial-border-strong)" },
    { label: "M+", val: "101.9", bg: "var(--dial-accent-2)", fg: "var(--dial-fg)", border: "var(--dial-border-strong)" },
    { label: "4", val: "104.5", bg: "var(--dial-screen-bg)", fg: "var(--dial-screen-fg)", border: "var(--dial-screen-bg)" },
    { label: "5", val: "106.2", bg: "var(--dial-screen-bg)", fg: "var(--dial-screen-fg)", border: "var(--dial-screen-bg)" },
    { label: "EQ", val: "107.8", bg: "var(--dial-accent-4)", fg: "var(--dial-accent-fg)", border: "var(--dial-accent-4)" },
    { label: "=", val: "104.5", bg: "var(--dial-accent)", fg: "var(--dial-accent-fg)", border: "var(--dial-accent)" },
  ];

  const op1Encoders = [
    { label: "BLU", color: "var(--dial-accent-2)" },
    { label: "OCH", color: "var(--dial-accent-3)" },
    { label: "SLV", color: "var(--dial-accent-4)" },
    { label: "VER", color: "var(--dial-accent)" },
  ];

  return (
    <section id="five-eras" className="flex flex-col gap-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="flex flex-col gap-2">
          <span className="dial-etched">{copy.eyebrow}</span>
          <h2 className="dial-display-title font-[family-name:var(--dial-font-display)] text-2xl font-bold tracking-tight text-[var(--dial-fg)] sm:text-3xl">
            {copy.title}
          </h2>
          <p className="max-w-2xl text-sm text-[var(--dial-muted)] leading-relaxed">
            {copy.subtitle}
          </p>
        </div>

        <div className="font-[family-name:var(--dial-font-mono)] text-[11px] font-semibold tracking-wider text-[var(--dial-muted)] uppercase">
          {lang === "vi" ? "5 CHẤT LIỆU · NHẤN ĐỂ ÁP DỤNG" : "5 FINISHES · CLICK TO SWITCH"}
        </div>
      </div>

      {/* 5 Unmistakably Distinct Hardware Machines Side-by-Side (100% token-driven via scoped DialProvider) */}
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-5">
        {/* ================================================================
         * 01 · RAMS — Braun SK-4 / ET-66 (Warm Matte Aluminum + Speaker Grille + Round ET-66 Keys)
         * ================================================================ */}
        <DialProvider
          target="self"
          theme="rams"
          mode="light"
          defaultSound={false}
          className={`relative flex min-w-0 flex-col justify-between overflow-hidden rounded-[16px] border-2 bg-[var(--dial-bg)] transition-[border-color,box-shadow] duration-200 ${
            activeTheme === "rams"
              ? "border-[var(--dial-accent)] shadow-[0_0_0_2px_var(--dial-accent),var(--dial-shadow-lg)]"
              : "border-[var(--dial-border-strong)] shadow-[var(--dial-shadow)]"
          }`}
        >
          {/* Perforated Braun Speaker Dot Grille */}
          <div className="flex items-center justify-between gap-2 border-b border-[var(--dial-border)] bg-[var(--dial-surface)] px-3.5 py-2">
            <div className="min-w-0">
              <div className="font-[family-name:var(--dial-font-mono)] text-[11px] font-bold tracking-[0.14em] text-[var(--dial-fg)] uppercase">
                01 · RAMS
              </div>
              <div className="whitespace-nowrap font-[family-name:var(--dial-font-mono)] text-[11px] font-semibold text-[var(--dial-accent)]">
                {lang === "vi" ? "Nhôm lì · 1962" : "Matte · 1962"}
              </div>
            </div>
            <div
              aria-hidden="true"
              className="dial-grille h-6 w-14 shrink-0 rounded-[4px] opacity-85"
            />
          </div>

          <div className="flex flex-1 flex-col justify-between gap-3.5 p-3.5">
            <div>
              <div className="text-xs font-semibold text-[var(--dial-fg)]">
                {lang === "vi" ? DIAL_THEME_META.rams.eraVi : DIAL_THEME_META.rams.era}
              </div>
              <p className="mt-1 text-[11px] leading-relaxed text-[var(--dial-muted)]">
                {lang === "vi" ? DIAL_THEME_META.rams.taglineVi : DIAL_THEME_META.rams.tagline}
              </p>
            </div>

            {/* Live Braun ET-66 Faceplate Specimen */}
            <div className="flex flex-col gap-2.5 rounded-[12px] bg-[var(--dial-surface-elevated)] p-2.5 shadow-[inset_0_1px_0_var(--dial-bevel-light)]">
              {/* Warm smoked-acrylic tuner strip */}
              <div className="dial-screen flex items-center justify-between px-2.5 py-1.5 text-xs">
                <span className="text-[11px] tracking-widest opacity-70">FM</span>
                <span className="dial-tabular font-bold tracking-wider">
                  {ramsKey} <span className="text-[11px] text-[var(--dial-screen-accent)]">MHz</span>
                </span>
              </div>

              {/* Iconic ET-66 circular domed keycaps */}
              <div className="grid grid-cols-4 gap-1.5">
                {et66Buttons.map((btn) => (
                  <button
                    key={btn.label}
                    type="button"
                    onClick={() => {
                      playSound("click");
                      setRamsKey(btn.val);
                    }}
                    className="dial-tactile-chip flex h-7 w-full cursor-pointer items-center justify-center rounded-full border font-[family-name:var(--dial-font-mono)] text-[11px] font-bold shadow-[inset_0_1px_0_rgba(255,255,255,0.35),0_2px_0_rgba(27,26,23,0.28)]"
                    style={{
                      backgroundColor: btn.bg,
                      color: btn.fg,
                      borderColor: btn.border,
                    }}
                  >
                    {btn.label}
                  </button>
                ))}
              </div>
            </div>

            <button
              type="button"
              onClick={() => activateEra("rams", 0)}
              className={`dial-tactile dial-focus-ring w-full cursor-pointer rounded-full border px-3 py-2 font-[family-name:var(--dial-font-mono)] text-[11px] font-bold tracking-[0.06em] uppercase transition-[background-color,border-color,color,box-shadow] ${
                activeTheme === "rams"
                  ? "border-[var(--dial-accent)] bg-[var(--dial-accent)] text-[var(--dial-accent-fg)] shadow-[var(--dial-btn-primary-shadow)]"
                  : "border-[var(--dial-border-strong)] bg-[var(--dial-surface-elevated)] text-[var(--dial-fg)] shadow-[var(--dial-btn-shadow)]"
              }`}
            >
              {activeTheme === "rams" ? copy.activeBtn : copy.applyBtn}
            </button>
          </div>
        </DialProvider>

        {/* ================================================================
         * 02 · FIELD — Teenage Engineering OP-1 Field (Flat CNC Aluminum + Flush Jet-Black OLED + 4 Encoders)
         * ================================================================ */}
        <DialProvider
          target="self"
          theme="field"
          mode="light"
          defaultSound={false}
          className={`relative flex min-w-0 flex-col justify-between overflow-hidden rounded-[4px] border bg-[var(--dial-bg)] transition-[border-color,box-shadow] duration-200 ${
            activeTheme === "field"
              ? "border-[var(--dial-accent)] ring-2 ring-[var(--dial-accent)]"
              : "border-[var(--dial-border-strong)]"
          }`}
        >
          {/* Laser-etched CNC Header */}
          <div className="flex items-center justify-between border-b border-[var(--dial-border)] bg-[var(--dial-surface)] px-3 py-2">
            <div>
              <div className="font-[family-name:var(--dial-font-mono)] text-[11px] font-bold tracking-[0.14em] text-[var(--dial-fg)] uppercase">
                02 · FIELD
              </div>
              <div className="font-[family-name:var(--dial-font-mono)] text-[11px] font-semibold text-[var(--dial-accent-2)]">
                {lang === "vi" ? "Nhôm CNC · OLED" : "CNC · OLED"}
              </div>
            </div>
            <div className="flex items-center gap-1">
              {op1Encoders.map((e) => (
                <span
                  key={e.label}
                  className="h-2.5 w-2.5 rounded-full"
                  style={{ backgroundColor: e.color }}
                />
              ))}
            </div>
          </div>

          <div className="flex flex-1 flex-col justify-between gap-3 p-3">
            <div>
              <div className="text-xs font-semibold text-[var(--dial-fg)]">
                {lang === "vi" ? DIAL_THEME_META.field.eraVi : DIAL_THEME_META.field.era}
              </div>
              <p className="mt-1 text-[11px] leading-relaxed text-[var(--dial-muted)]">
                {lang === "vi" ? DIAL_THEME_META.field.taglineVi : DIAL_THEME_META.field.tagline}
              </p>
            </div>

            {/* Flush Pitch-Black OLED Window + 4 Color-Coded OP-1 Encoders */}
            <div className="flex flex-col gap-2.5 rounded-[4px] bg-[var(--dial-surface)] p-2">
              {/* True-black recessed OLED */}
              <div className="dial-screen flex flex-col gap-1.5 p-2.5">
                <div className="flex items-center justify-between text-[11px] tracking-widest opacity-70">
                  <span>TAPE 01</span>
                  <span className="text-[var(--dial-screen-accent)]">● REC 124</span>
                </div>
                <div className="grid grid-cols-4 items-end gap-1.5 pt-1" style={{ height: 34 }}>
                  {fieldEncoder.map((val, i) => (
                    <div key={op1Encoders[i].label} className="flex h-full flex-col justify-end">
                      <div
                        className="w-full rounded-[2px] transition-[height] duration-150"
                        style={{
                          height: `${Math.max(20, val)}%`,
                          backgroundColor: op1Encoders[i].color,
                        }}
                      />
                    </div>
                  ))}
                </div>
              </div>

              {/* 4 Iconic Color-Coded OP-1 Encoders */}
              <div className="grid grid-cols-4 gap-1.5">
                {op1Encoders.map((enc, i) => (
                  <button
                    key={enc.label}
                    type="button"
                    onClick={() => {
                      playSound("detent", (i + 1) / 4);
                      setFieldEncoder((prev) =>
                        prev.map((v, idx) => (idx === i ? ((v + 18) % 85) + 15 : v)),
                      );
                    }}
                    title={`Step ${enc.label} encoder`}
                    className="dial-tactile-chip flex cursor-pointer flex-col items-center gap-1 rounded-[3px] border border-[var(--dial-border)] bg-[var(--dial-surface-elevated)] py-1.5 hover:border-[var(--dial-border-strong)]"
                  >
                    <span
                      className="flex h-5 w-5 items-center justify-center rounded-full border-2 shadow-inner"
                      style={{
                        borderColor: enc.color,
                        background: "var(--dial-knob-body)",
                      }}
                    >
                      <span
                        className="h-1.5 w-1.5 rounded-full"
                        style={{ backgroundColor: enc.color }}
                      />
                    </span>
                    <span className="dial-tabular font-[family-name:var(--dial-font-mono)] text-[11px] font-bold text-[var(--dial-muted)]">
                      {fieldEncoder[i]}
                    </span>
                  </button>
                ))}
              </div>
            </div>

            <button
              type="button"
              onClick={() => activateEra("field", 1)}
              className={`dial-tactile dial-focus-ring w-full cursor-pointer rounded-[4px] border px-3 py-2 font-[family-name:var(--dial-font-mono)] text-[11px] font-bold tracking-[0.06em] uppercase transition-[background-color,border-color,color] ${
                activeTheme === "field"
                  ? "border-[var(--dial-accent)] bg-[var(--dial-accent)] text-[var(--dial-accent-fg)]"
                  : "border-[var(--dial-border-strong)] bg-[var(--dial-surface-elevated)] text-[var(--dial-fg)]"
              }`}
            >
              {activeTheme === "field" ? copy.activeBtn : copy.applyBtn}
            </button>
          </div>
        </DialProvider>

        {/* ================================================================
         * 03 · EURORACK — 3U Modular Synth (Horizontal Brushed Dark Metal + 4 Corner Screws + 3.5mm Jacks & Cable)
         * ================================================================ */}
        <DialProvider
          target="self"
          theme="eurorack"
          mode="dark"
          defaultSound={false}
          className={`dial-brushed-metal relative flex min-w-0 flex-col justify-between overflow-hidden rounded-[2px] border-2 bg-[var(--dial-surface)] transition-[border-color,box-shadow] duration-200 ${
            activeTheme === "eurorack"
              ? "border-[var(--dial-accent)] shadow-[0_0_0_1px_var(--dial-accent),var(--dial-glow)]"
              : "border-[var(--dial-border-strong)] shadow-[var(--dial-shadow)]"
          }`}
        >
          {/* 4 Physical Metallic Slotted Corner Screws */}
          <CornerScrew className="top-1.5 left-1.5 z-10" />
          <CornerScrew className="top-1.5 right-1.5 z-10" />
          <CornerScrew className="bottom-1.5 left-1.5 z-10" />
          <CornerScrew className="bottom-1.5 right-1.5 z-10" />

          {/* Top 3U Mounting Rail */}
          <div className="flex items-center justify-between border-b border-[var(--dial-border)] bg-[var(--dial-bg)] px-6 py-2">
            <div>
              <div className="font-[family-name:var(--dial-font-mono)] text-[11px] font-bold tracking-[0.14em] text-[var(--dial-fg)] uppercase">
                03 · EURORACK
              </div>
              <div className="font-[family-name:var(--dial-font-mono)] text-[11px] font-semibold text-[var(--dial-accent)]">
                {lang === "vi" ? "Tủ 3U · Dây nối" : "3U Modular"}
              </div>
            </div>
            <span className="h-2 w-2 rounded-full bg-[var(--dial-accent)] shadow-[0_0_8px_var(--dial-accent)]" />
          </div>

          <div className="flex flex-1 flex-col justify-between gap-3 px-4 py-3.5">
            <div>
              <div className="text-xs font-semibold text-[var(--dial-fg)]">
                {lang === "vi" ? DIAL_THEME_META.eurorack.eraVi : DIAL_THEME_META.eurorack.era}
              </div>
              <p className="mt-1 text-[11px] leading-relaxed text-[var(--dial-muted)]">
                {lang === "vi" ? DIAL_THEME_META.eurorack.taglineVi : DIAL_THEME_META.eurorack.tagline}
              </p>
            </div>

            {/* Live Modular Faceplate: Knob + LEDs + 3.5mm Chrome Jacks + Draped Patch Cable */}
            <div className="relative flex flex-col gap-2 rounded-[2px] bg-[var(--dial-bg)]/90 p-2.5">
              <div className="flex items-center justify-between gap-2">
                <RotaryKnob size="sm" defaultValue={68} detents={9} label="VCO" color="accent" />
                <div className="flex flex-col items-end gap-1.5 font-[family-name:var(--dial-font-mono)] text-[11px]">
                  <span className="inline-flex items-center gap-1.5 text-[var(--dial-accent)]">
                    GATE
                    <span className="h-2 w-2 rounded-full bg-[var(--dial-accent)] shadow-[0_0_8px_var(--dial-accent)]" />
                  </span>
                  <span className="inline-flex items-center gap-1.5 text-[var(--dial-danger)]">
                    PEAK
                    <span className="h-2 w-2 rounded-full bg-[var(--dial-danger)] shadow-[0_0_8px_var(--dial-danger)]" />
                  </span>
                  <span className="inline-flex items-center gap-1.5 text-[var(--dial-accent-2)]">
                    1V/OCT
                    <span className="h-2 w-2 rounded-full bg-[var(--dial-accent-2)] shadow-[0_0_8px_var(--dial-accent-2)]" />
                  </span>
                </div>
              </div>

              {/* 3.5mm Chrome Patch Jacks + Gravity Catenary Cable */}
              <button
                type="button"
                onClick={() => {
                  playSound(euroCableB ? "patch-out" : "patch-in");
                  setEuroCableB((v) => !v);
                }}
                title="Click to re-patch 3.5mm CV cable"
                className="dial-recessed relative mt-1 grid cursor-pointer grid-cols-4 px-0 py-2"
              >
                {["CV", "FM", "OUT", "CLK"].map((j) => (
                  <div key={j} className="flex flex-col items-center gap-0.5">
                    <span className="flex h-4 w-4 items-center justify-center rounded-full border-2 border-[var(--dial-border-strong)] bg-[var(--dial-surface-elevated)] shadow-inner">
                      <span className="h-1.5 w-1.5 rounded-full bg-[var(--dial-recessed)]" />
                    </span>
                    <span className="font-[family-name:var(--dial-font-mono)] text-[11px] font-bold text-[var(--dial-muted)]">
                      {j}
                    </span>
                  </div>
                ))}
                {/* Draped smooth catenary vector patch cable (sags downward into jack holes) */}
                <svg
                  aria-hidden="true"
                  viewBox="0 0 180 46"
                  className="pointer-events-none absolute inset-0 h-full w-full overflow-visible"
                >
                  <path
                    d={
                      euroCableB
                        ? "M 22.5 16 Q 90 48 157.5 16"
                        : "M 67.5 16 Q 112.5 44 157.5 16"
                    }
                    fill="none"
                    stroke={euroCableB ? "var(--dial-accent-2)" : "var(--dial-accent)"}
                    strokeWidth="2.6"
                    strokeLinecap="round"
                  />
                  <circle cx={euroCableB ? 22.5 : 67.5} cy="16" r="3" fill={euroCableB ? "var(--dial-accent-2)" : "var(--dial-accent)"} />
                  <circle cx="157.5" cy="16" r="3" fill={euroCableB ? "var(--dial-accent-2)" : "var(--dial-accent)"} />
                </svg>
              </button>
            </div>

            <button
              type="button"
              onClick={() => activateEra("eurorack", 2)}
              className={`dial-tactile dial-focus-ring mx-1 w-[calc(100%-0.5rem)] cursor-pointer rounded-[2px] border px-3 py-2 font-[family-name:var(--dial-font-mono)] text-[11px] font-bold tracking-[0.08em] uppercase transition-[background-color,border-color,color,box-shadow] ${
                activeTheme === "eurorack"
                  ? "border-[var(--dial-accent)] bg-[var(--dial-accent)] text-[var(--dial-accent-fg)] shadow-[var(--dial-btn-primary-shadow)]"
                  : "border-[var(--dial-border-strong)] bg-[var(--dial-surface-elevated)] text-[var(--dial-fg)] hover:border-[var(--dial-accent)]"
              }`}
            >
              {activeTheme === "eurorack" ? copy.activeBtn : copy.applyBtn}
            </button>
          </div>
        </DialProvider>

        {/* ================================================================
         * 04 · AVIONICS — Cockpit MFD & HUD (45° Chamfer + [ ] HUD Brackets + Yellow-Black Hazard Stripe + Guarded Switch)
         * ================================================================ */}
        <DialProvider
          target="self"
          theme="avionics"
          mode="dark"
          defaultSound={false}
          className={`dial-chamfer relative flex min-w-0 flex-col justify-between overflow-hidden border bg-[var(--dial-surface)] transition-[border-color,box-shadow] duration-200 ${
            activeTheme === "avionics"
              ? "border-[var(--dial-accent)] shadow-[var(--dial-glow)]"
              : "border-[var(--dial-border-strong)]"
          }`}
        >
          {/* Unclipped HUD Corner Targeting Brackets (only non-chamfered corners) */}
          <HudBracket corner="tr" />
          <HudBracket corner="bl" />

          {/* Diagonal Yellow-Black Master Caution Hazard Strip */}
          <div className="dial-hazard-stripe h-2 w-full" />

          <div className="flex items-center justify-between border-b border-[var(--dial-border)] bg-[var(--dial-surface-elevated)]/70 px-3.5 py-2">
            <div>
              <div className="font-[family-name:var(--dial-font-mono)] text-[11px] font-bold tracking-[0.14em] text-[var(--dial-fg)] uppercase">
                04 · AVIONICS
              </div>
              <div className="font-[family-name:var(--dial-font-mono)] text-[11px] font-bold text-[var(--dial-accent)]">
                {lang === "vi" ? "Buồng lái · HUD" : "Cockpit HUD"}
              </div>
            </div>
            <span className="border border-[var(--dial-warning)]/60 bg-[var(--dial-warning)]/15 px-1.5 py-0.5 font-[family-name:var(--dial-font-mono)] text-[11px] font-bold text-[var(--dial-warning)]">
              {avionicsArmed ? "ARMED" : "SAFE"}
            </span>
          </div>

          <div className="flex flex-1 flex-col justify-between gap-3 p-3.5">
            <div>
              <div className="text-xs font-semibold text-[var(--dial-fg)]">
                {lang === "vi" ? DIAL_THEME_META.avionics.eraVi : DIAL_THEME_META.avionics.era}
              </div>
              <p className="mt-1 text-[11px] leading-relaxed text-[var(--dial-muted)]">
                {lang === "vi" ? DIAL_THEME_META.avionics.taglineVi : DIAL_THEME_META.avionics.tagline}
              </p>
            </div>

            {/* Live NVIS HUD Pitch Ladder + Master Caution + Guarded Toggle */}
            <div className="flex flex-col gap-2 bg-[var(--dial-recessed)] p-2.5">
              {/* Vector HUD Attitude Reticle */}
              <div className="dial-screen relative overflow-hidden px-2 py-1.5">
                <svg viewBox="0 0 180 48" className="h-12 w-full">
                  <line x1="16" y1="24" x2="72" y2="24" stroke="var(--dial-accent)" strokeWidth="1.5" />
                  <line x1="108" y1="24" x2="164" y2="24" stroke="var(--dial-accent)" strokeWidth="1.5" />
                  <path d="M78 24 L85 24 L90 29 L95 24 L102 24" fill="none" stroke="var(--dial-warning)" strokeWidth="1.8" />
                  <line x1="58" y1="12" x2="78" y2="12" stroke="var(--dial-accent)" strokeOpacity="0.6" strokeWidth="1" />
                  <line x1="102" y1="12" x2="122" y2="12" stroke="var(--dial-accent)" strokeOpacity="0.6" strokeWidth="1" />
                  <line x1="58" y1="36" x2="78" y2="36" stroke="var(--dial-accent)" strokeOpacity="0.6" strokeWidth="1" />
                  <line x1="102" y1="36" x2="122" y2="36" stroke="var(--dial-accent)" strokeOpacity="0.6" strokeWidth="1" />
                  <text x="6" y="11" fill="var(--dial-accent)" fontSize="8" fontFamily="monospace">M 0.84</text>
                  <text x="130" y="11" fill="var(--dial-accent)" fontSize="8" fontFamily="monospace">34200</text>
                  <text x="72" y="45" fill="var(--dial-accent)" fontSize="7.5" fontFamily="monospace">HDG 274°</text>
                </svg>
              </div>

              {/* Guarded Switch + Master Caution Button */}
              <div className="flex items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={() => {
                    playSound(avionicsArmed ? "guard-close" : "guard-open");
                    setAvionicsArmed((v) => !v);
                  }}
                  className="dial-tactile flex flex-1 cursor-pointer items-center justify-between border border-[var(--dial-danger)]/70 bg-[var(--dial-danger)]/20 px-2 py-1.5 font-[family-name:var(--dial-font-mono)] text-[11px] font-bold tracking-wider text-[var(--dial-fg)] uppercase"
                >
                  <span>GUARD</span>
                  <span className="h-2.5 w-4 rounded-[2px] bg-[var(--dial-danger)] shadow-[0_0_8px_var(--dial-danger)]" />
                </button>
                <button
                  type="button"
                  aria-pressed={cautionAck}
                  onClick={() => {
                    playSound("click");
                    setCautionAck((v) => !v);
                  }}
                  className={`dial-tactile dial-focus-ring flex cursor-pointer items-center gap-1 border px-2 py-1.5 font-[family-name:var(--dial-font-mono)] text-[11px] font-bold transition-colors ${
                    cautionAck
                      ? "border-[var(--dial-accent)]/70 bg-[var(--dial-accent)]/15 text-[var(--dial-accent)]"
                      : "border-[var(--dial-warning)]/60 bg-[var(--dial-warning)]/15 text-[var(--dial-warning)]"
                  }`}
                >
                  <span>{cautionAck ? "✓ ACK" : "▲ CAUT"}</span>
                </button>
              </div>
            </div>

            <button
              type="button"
              onClick={() => activateEra("avionics", 3)}
              className={`dial-tactile dial-focus-ring w-full cursor-pointer border px-3 py-2 font-[family-name:var(--dial-font-mono)] text-[11px] font-bold tracking-[0.1em] uppercase transition-[background-color,border-color,color,box-shadow] ${
                activeTheme === "avionics"
                  ? "border-[var(--dial-accent)] bg-[var(--dial-accent)] text-[var(--dial-accent-fg)] shadow-[var(--dial-btn-primary-shadow)]"
                  : "border-[var(--dial-border-strong)] bg-[var(--dial-surface-elevated)] text-[var(--dial-accent)] hover:border-[var(--dial-accent)]"
              }`}
              style={{
                clipPath:
                  "polygon(7px 0, 100% 0, 100% calc(100% - 7px), calc(100% - 7px) 100%, 0 100%, 0 7px)",
              }}
            >
              {activeTheme === "avionics" ? copy.activeBtn : copy.applyBtn}
            </button>
          </div>
        </DialProvider>

        {/* ================================================================
         * 05 · OSCILLOSCOPE — Tektronix 2465 CRT (Curved CRT Tube + 10×8 Graticule + Glowing P31 Vector Wave)
         * ================================================================ */}
        <DialProvider
          target="self"
          theme="oscilloscope"
          mode="dark"
          defaultSound={false}
          className={`relative flex min-w-0 flex-col justify-between overflow-hidden rounded-[20px] border-2 bg-[var(--dial-surface)] transition-[border-color,box-shadow] duration-200 ${
            activeTheme === "oscilloscope"
              ? "border-[var(--dial-accent)] shadow-[0_0_0_1px_var(--dial-accent),var(--dial-glow)]"
              : "border-[var(--dial-border-strong)] shadow-[var(--dial-panel-shadow)]"
          }`}
        >
          {/* Curved CRT Lab Header */}
          <div className="flex items-center justify-between border-b border-[var(--dial-border)] bg-[var(--dial-surface-elevated)]/70 px-4 py-2">
            <div>
              <div className="dial-display-title font-[family-name:var(--dial-font-mono)] text-[11px] font-bold tracking-[0.12em] text-[var(--dial-fg)] uppercase">
                05 · OSCILLOSCOPE
              </div>
              <div className="font-[family-name:var(--dial-font-mono)] text-[11px] font-semibold text-[var(--dial-accent)]">
                {lang === "vi" ? "Ống kính CRT · P31" : "CRT Vector · P31"}
              </div>
            </div>
            <span className="h-2.5 w-2.5 rounded-full bg-[var(--dial-accent)] shadow-[0_0_10px_var(--dial-accent)]" />
          </div>

          <div className="flex flex-1 flex-col justify-between gap-3 p-3.5">
            <div>
              <div className="text-xs font-semibold text-[var(--dial-fg)]">
                {lang === "vi" ? DIAL_THEME_META.oscilloscope.eraVi : DIAL_THEME_META.oscilloscope.era}
              </div>
              <p className="mt-1 text-[11px] leading-relaxed text-[var(--dial-muted)]">
                {lang === "vi"
                  ? DIAL_THEME_META.oscilloscope.taglineVi
                  : DIAL_THEME_META.oscilloscope.tagline}
              </p>
            </div>

            {/* Live Curved CRT Graticule Tube + Vector Phosphor Waveform */}
            <div className="flex flex-col gap-2 rounded-[14px] bg-[var(--dial-recessed)] p-2">
              <div className="dial-screen relative overflow-hidden">
                <svg viewBox="0 0 200 72" className="block h-[72px] w-full">
                  <defs>
                    <filter id="p31-glow" x="-20%" y="-30%" width="140%" height="160%">
                      <feGaussianBlur stdDeviation="2.4" result="blur" />
                      <feMerge>
                        <feMergeNode in="blur" />
                        <feMergeNode in="SourceGraphic" />
                      </feMerge>
                    </filter>
                  </defs>
                  {/* 10x4 Graticule Grid */}
                  {[20, 40, 60, 80, 100, 120, 140, 160, 180].map((x) => (
                    <line
                      key={x}
                      x1={x}
                      y1="0"
                      x2={x}
                      y2="72"
                      stroke="var(--dial-accent)"
                      strokeOpacity={x === 100 ? "0.34" : "0.14"}
                      strokeWidth="1"
                    />
                  ))}
                  {[18, 36, 54].map((y) => (
                    <line
                      key={y}
                      x1="0"
                      y1={y}
                      x2="200"
                      y2={y}
                      stroke="var(--dial-accent)"
                      strokeOpacity={y === 36 ? "0.34" : "0.14"}
                      strokeWidth="1"
                    />
                  ))}
                  {/* Luminous Smooth Vector P31 Phosphor Trace (kept clear of CH1 readout) */}
                  {scopeMode === "xy" ? (
                    <path
                      d="M100 22 C142 22 152 60 100 60 C48 60 58 22 100 22 M100 26 C132 41 132 41 100 56 C68 41 68 41 100 26"
                      fill="none"
                      stroke="var(--dial-accent)"
                      strokeWidth="2.1"
                      filter="url(#p31-glow)"
                    />
                  ) : (
                    <>
                      <path
                        d="M0 41 C16 22, 28 22, 42 41 C56 60, 68 60, 82 41 C96 22, 108 22, 122 41 C136 60, 148 60, 162 41 C176 22, 188 22, 200 41"
                        fill="none"
                        stroke="var(--dial-accent)"
                        strokeWidth="2.2"
                        filter="url(#p31-glow)"
                      />
                      {scopeMode === "ch2" && (
                        <path
                          d="M0 48 C24 26, 48 56, 72 34 C96 22, 120 60, 144 38 C168 24, 184 54, 200 36"
                          fill="none"
                          stroke="var(--dial-accent-2)"
                          strokeWidth="1.7"
                          filter="url(#p31-glow)"
                        />
                      )}
                    </>
                  )}
                </svg>
                <span className="pointer-events-none absolute top-1 left-2 font-[family-name:var(--dial-font-mono)] text-[11px] font-bold text-[var(--dial-accent)]/85">
                  CH1 2.0ms
                </span>
                <span className="pointer-events-none absolute top-1 right-2 font-[family-name:var(--dial-font-mono)] text-[11px] font-bold text-[var(--dial-accent-2)]">
                  TRIG
                </span>
              </div>

              {/* Lab Channel Selector Keys */}
              <div className="grid grid-cols-3 gap-1">
                {(["fm", "ch2", "xy"] as const).map((m) => (
                  <button
                    key={m}
                    type="button"
                    onClick={() => {
                      playSound("click");
                      setScopeMode(m);
                    }}
                    className={`dial-tactile-chip cursor-pointer rounded-[8px] border py-1 font-[family-name:var(--dial-font-mono)] text-[11px] font-bold uppercase ${
                      scopeMode === m
                        ? "border-[var(--dial-accent)] bg-[var(--dial-accent)]/20 text-[var(--dial-accent)]"
                        : "border-[var(--dial-border)] bg-[var(--dial-surface)] text-[var(--dial-muted)]"
                    }`}
                  >
                    {m === "fm" ? "CH1" : m === "ch2" ? "DUAL" : "X-Y"}
                  </button>
                ))}
              </div>
            </div>

            <button
              type="button"
              onClick={() => activateEra("oscilloscope", 4)}
              className={`dial-tactile dial-focus-ring w-full cursor-pointer rounded-[10px] border px-3 py-2 font-[family-name:var(--dial-font-mono)] text-[11px] font-bold tracking-[0.06em] uppercase transition-[background-color,border-color,color,box-shadow] ${
                activeTheme === "oscilloscope"
                  ? "border-[var(--dial-accent)] bg-[var(--dial-accent)] text-[var(--dial-accent-fg)] shadow-[var(--dial-btn-primary-shadow)]"
                  : "border-[var(--dial-border-strong)] bg-[var(--dial-surface-elevated)] text-[var(--dial-accent)] hover:border-[var(--dial-accent)]"
              }`}
            >
              {activeTheme === "oscilloscope" ? copy.activeBtn : copy.applyBtn}
            </button>
          </div>
        </DialProvider>
      </div>
    </section>
  );
}
