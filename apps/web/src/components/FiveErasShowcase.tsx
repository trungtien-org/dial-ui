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
      <circle cx="7" cy="7" r="5.6" fill="#4c5567" stroke="#8e99ae" strokeWidth="1" />
      <circle cx="7" cy="7" r="3.2" fill="#2d3340" />
      <line
        x1="4.1"
        y1="9.9"
        x2="9.9"
        y2="4.1"
        stroke="#0b0e14"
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
      <path d={d} fill="none" stroke="#18e07a" strokeWidth="2" />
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
  const [scopeMode, setScopeMode] = React.useState<"fm" | "xy" | "ch2">("fm");

  const activateEra = (eraId: DialTheme, idx: number) => {
    const meta = DIAL_THEME_META[eraId];
    playSound("detent", (idx + 1) / 5);
    setTheme(eraId);
    setMode(meta.nativeMode);
  };

  const et66Buttons = [
    { label: "7", val: "088.3", bg: "#f9f7f2", fg: "#1b1a17", border: "#b8b0a0" },
    { label: "8", val: "092.7", bg: "#f9f7f2", fg: "#1b1a17", border: "#b8b0a0" },
    { label: "9", val: "098.1", bg: "#f9f7f2", fg: "#1b1a17", border: "#b8b0a0" },
    { label: "M+", val: "101.9", bg: "#d89b14", fg: "#1b1a17", border: "#a37209" },
    { label: "4", val: "104.5", bg: "#3a3834", fg: "#f7f4ec", border: "#1f1e1b" },
    { label: "5", val: "106.2", bg: "#3a3834", fg: "#f7f4ec", border: "#1f1e1b" },
    { label: "EQ", val: "107.8", bg: "#4d6b47", fg: "#ffffff", border: "#354b31" },
    { label: "=", val: "104.5", bg: "#e84e1b", fg: "#ffffff", border: "#a9320c" },
  ];

  const op1Encoders = [
    { label: "BLU", color: "#2e86ff" },
    { label: "OCH", color: "#e5a93b" },
    { label: "SLV", color: "#9ca3af" },
    { label: "VER", color: "#ff5c28" },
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
          {lang === "vi" ? "5 CỖ MÁY VẬT LÝ · TƯƠNG TÁC TRỰC TIẾP" : "5 PHYSICAL MACHINES · LIVE FACEPLATES"}
        </div>
      </div>

      {/* 5 Unmistakably Distinct Hardware Machines Side-by-Side */}
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-5">
        {/* ================================================================
         * 01 · RAMS — Braun SK-4 / ET-66 (Warm Matte Aluminum + Speaker Grille + Round ET-66 Keys)
         * ================================================================ */}
        <DialProvider
          target="self"
          theme="rams"
          mode="light"
          defaultSound={false}
          className={`relative flex flex-col justify-between overflow-hidden rounded-[16px] border-2 bg-[#eae6dc] transition-all ${
            activeTheme === "rams"
              ? "border-[#e84e1b] shadow-[0_0_0_2px_#e84e1b,0_14px_30px_rgba(27,26,23,0.16)]"
              : "border-[#bfb7a8] shadow-[0_6px_18px_rgba(27,26,23,0.1)]"
          }`}
        >
          {/* Perforated Braun Speaker Dot Grille */}
          <div className="flex items-center justify-between border-b border-[#cbc4b6] bg-[#f4f1e8] px-3.5 py-2.5">
            <div>
              <div className="font-[family-name:var(--dial-font-mono)] text-[11px] font-bold tracking-[0.14em] text-[#1b1a17] uppercase">
                01 · RAMS
              </div>
              <div className="font-[family-name:var(--dial-font-mono)] text-[11px] font-semibold text-[#e84e1b]">
                SK-4 / ET-66 · 1962
              </div>
            </div>
            <div
              aria-hidden="true"
              className="h-6 w-20 rounded-[4px]"
              style={{
                backgroundImage: "radial-gradient(circle, #6d675c 1.4px, transparent 1.7px)",
                backgroundSize: "6px 6px",
              }}
            />
          </div>

          <div className="flex flex-1 flex-col justify-between gap-3.5 p-3.5">
            <div>
              <div className="text-xs font-semibold text-[#1b1a17]">
                {lang === "vi" ? DIAL_THEME_META.rams.eraVi : DIAL_THEME_META.rams.era}
              </div>
              <p className="mt-1 text-[11px] leading-relaxed text-[#5c5850]">
                {lang === "vi" ? DIAL_THEME_META.rams.taglineVi : DIAL_THEME_META.rams.tagline}
              </p>
            </div>

            {/* Live Braun ET-66 Faceplate Specimen */}
            <div className="flex flex-col gap-2.5 rounded-[12px] border border-[#c7c0b2] bg-[#f8f6f0] p-2.5 shadow-[inset_0_1px_0_rgba(255,255,255,0.9)]">
              {/* Warm smoked-acrylic tuner strip */}
              <div className="flex items-center justify-between rounded-[7px] bg-[#1f1e1b] px-2.5 py-1.5 font-[family-name:var(--dial-font-mono)] text-xs text-[#f4efe4]">
                <span className="text-[11px] tracking-widest text-[#a69f92]">FM</span>
                <span className="dial-tabular font-bold tracking-wider text-[#f4efe4]">
                  {ramsKey} <span className="text-[11px] text-[#e84e1b]">MHz</span>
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
                    className="dial-tactile flex h-7 w-full cursor-pointer items-center justify-center rounded-full border font-[family-name:var(--dial-font-mono)] text-[11px] font-bold shadow-[inset_0_1px_0_rgba(255,255,255,0.35),0_2px_0_rgba(27,26,23,0.28)]"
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
              className={`dial-tactile dial-focus-ring w-full cursor-pointer rounded-full border px-3 py-2 font-[family-name:var(--dial-font-mono)] text-[11px] font-bold tracking-[0.06em] uppercase transition ${
                activeTheme === "rams"
                  ? "border-[#b5360d] bg-[#e84e1b] text-white shadow-[0_2px_0_#9b2c09]"
                  : "border-[#999284] bg-[#fcfbf8] text-[#1b1a17] shadow-[0_2px_0_#999284] hover:bg-white"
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
          className={`relative flex flex-col justify-between overflow-hidden rounded-[4px] border bg-[#eceeef] transition-all ${
            activeTheme === "field"
              ? "border-[#ff5c28] ring-2 ring-[#ff5c28]"
              : "border-[#b7bec8]"
          }`}
        >
          {/* Laser-etched CNC Header */}
          <div className="flex items-center justify-between border-b border-[#c5cad2] bg-[#f5f6f7] px-3 py-2">
            <div>
              <div className="font-[family-name:var(--dial-font-mono)] text-[11px] font-bold tracking-[0.14em] text-[#111317] uppercase">
                02 · FIELD
              </div>
              <div className="font-[family-name:var(--dial-font-mono)] text-[11px] font-semibold text-[#2e86ff]">
                OP-1 FIELD · CNC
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
              <div className="text-xs font-semibold text-[#111317]">
                {lang === "vi" ? DIAL_THEME_META.field.eraVi : DIAL_THEME_META.field.era}
              </div>
              <p className="mt-1 text-[11px] leading-relaxed text-[#5b626e]">
                {lang === "vi" ? DIAL_THEME_META.field.taglineVi : DIAL_THEME_META.field.tagline}
              </p>
            </div>

            {/* Flush Pitch-Black OLED Window + 4 Color-Coded OP-1 Encoders */}
            <div className="flex flex-col gap-2.5 rounded-[4px] border border-[#c3c9d1] bg-[#f6f7f9] p-2">
              {/* True-black #070709 recessed OLED */}
              <div className="flex flex-col gap-1.5 rounded-[3px] border border-[#1d2129] bg-[#070709] p-2.5 font-[family-name:var(--dial-font-mono)] text-white shadow-[inset_0_2px_8px_rgba(0,0,0,0.9)]">
                <div className="flex items-center justify-between text-[11px] tracking-widest text-white/60">
                  <span>TAPE 01</span>
                  <span className="text-[#ff5c28]">● REC 124</span>
                </div>
                <div className="grid grid-cols-4 items-end gap-1.5 pt-1" style={{ height: 34 }}>
                  {fieldEncoder.map((val, i) => (
                    <div key={op1Encoders[i].label} className="flex h-full flex-col justify-end">
                      <div
                        className="w-full rounded-[1px] transition-all"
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
                    className="dial-tactile flex cursor-pointer flex-col items-center gap-1 rounded-[3px] border border-[#cfd4dc] bg-white py-1.5 hover:border-[#8d95a2]"
                  >
                    <span
                      className="flex h-5 w-5 items-center justify-center rounded-full border-2 shadow-inner"
                      style={{
                        borderColor: enc.color,
                        background: "radial-gradient(circle at 35% 30%, #fff 0%, #dde1e7 100%)",
                      }}
                    >
                      <span
                        className="h-1.5 w-1.5 rounded-full"
                        style={{ backgroundColor: enc.color }}
                      />
                    </span>
                    <span className="font-[family-name:var(--dial-font-mono)] text-[11px] font-bold text-[#5b626e]">
                      {fieldEncoder[i]}
                    </span>
                  </button>
                ))}
              </div>
            </div>

            <button
              type="button"
              onClick={() => activateEra("field", 1)}
              className={`dial-tactile dial-focus-ring w-full cursor-pointer rounded-[4px] border px-3 py-2 font-[family-name:var(--dial-font-mono)] text-[11px] font-bold tracking-[0.06em] uppercase transition ${
                activeTheme === "field"
                  ? "border-[#cc3d10] bg-[#ff5c28] text-white"
                  : "border-[#9ba3b0] bg-white text-[#111317] hover:bg-[#f8f9fa]"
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
          className={`dial-brushed-metal relative flex flex-col justify-between overflow-hidden rounded-[2px] border-2 bg-[#1a1d25] transition-all ${
            activeTheme === "eurorack"
              ? "border-[#f59e0b] shadow-[0_0_0_1px_#f59e0b,0_0_20px_rgba(245,158,11,0.28)]"
              : "border-[#4b5368] shadow-[0_10px_24px_rgba(0,0,0,0.45)]"
          }`}
        >
          {/* 4 Physical Metallic Slotted Corner Screws */}
          <CornerScrew className="top-1.5 left-1.5 z-10" />
          <CornerScrew className="top-1.5 right-1.5 z-10" />
          <CornerScrew className="bottom-1.5 left-1.5 z-10" />
          <CornerScrew className="bottom-1.5 right-1.5 z-10" />

          {/* Top 3U Mounting Rail */}
          <div className="flex items-center justify-between border-b border-[#3a4154] bg-[#12151c] px-6 py-2">
            <div>
              <div className="font-[family-name:var(--dial-font-mono)] text-[11px] font-bold tracking-[0.14em] text-[#eef2f8] uppercase">
                03 · EURORACK
              </div>
              <div className="font-[family-name:var(--dial-font-mono)] text-[11px] font-semibold text-[#f59e0b]">
                3U-RACK 84HP · ±12V
              </div>
            </div>
            <span className="h-2 w-2 rounded-full bg-[#f59e0b] shadow-[0_0_8px_#f59e0b]" />
          </div>

          <div className="flex flex-1 flex-col justify-between gap-3 px-4 py-3.5">
            <div>
              <div className="text-xs font-semibold text-[#eef2f8]">
                {lang === "vi" ? DIAL_THEME_META.eurorack.eraVi : DIAL_THEME_META.eurorack.era}
              </div>
              <p className="mt-1 text-[11px] leading-relaxed text-[#98a3b6]">
                {lang === "vi" ? DIAL_THEME_META.eurorack.taglineVi : DIAL_THEME_META.eurorack.tagline}
              </p>
            </div>

            {/* Live Modular Faceplate: Knob + LEDs + 3.5mm Chrome Jacks + Draped Patch Cable */}
            <div className="relative flex flex-col gap-2 rounded-[2px] border border-[#3e465a] bg-[#14171f]/90 p-2.5">
              <div className="flex items-center justify-between gap-2">
                <RotaryKnob size="sm" defaultValue={68} detents={9} label="VCO" color="accent" />
                <div className="flex flex-col items-end gap-1.5 font-[family-name:var(--dial-font-mono)] text-[11px]">
                  <span className="inline-flex items-center gap-1.5 text-[#f59e0b]">
                    GATE
                    <span className="h-2 w-2 rounded-full bg-[#f59e0b] shadow-[0_0_8px_#f59e0b]" />
                  </span>
                  <span className="inline-flex items-center gap-1.5 text-[#f43f5e]">
                    PEAK
                    <span className="h-2 w-2 rounded-full bg-[#f43f5e] shadow-[0_0_8px_#f43f5e]" />
                  </span>
                  <span className="inline-flex items-center gap-1.5 text-[#22d3ee]">
                    1V/OCT
                    <span className="h-2 w-2 rounded-full bg-[#22d3ee] shadow-[0_0_8px_#22d3ee]" />
                  </span>
                </div>
              </div>

              {/* 3.5mm Chrome Patch Jacks + Smooth Catenary Cable */}
              <button
                type="button"
                onClick={() => {
                  playSound(euroCableB ? "patch-out" : "patch-in");
                  setEuroCableB((v) => !v);
                }}
                title="Click to re-patch 3.5mm CV cable"
                className="relative mt-1 flex cursor-pointer items-center justify-between rounded-[2px] border border-[#323849] bg-[#0e1117] px-2.5 py-2"
              >
                {["CV", "FM", "OUT", "CLK"].map((j) => (
                  <div key={j} className="flex flex-col items-center gap-0.5">
                    <span className="flex h-4 w-4 items-center justify-center rounded-full border-2 border-[#94a0b8] bg-[#1e2330] shadow-inner">
                      <span className="h-1.5 w-1.5 rounded-full bg-[#05070b]" />
                    </span>
                    <span className="font-[family-name:var(--dial-font-mono)] text-[11px] font-bold text-[#8a96ab]">
                      {j}
                    </span>
                  </div>
                ))}
                {/* Draped smooth catenary vector patch cable */}
                <svg
                  aria-hidden="true"
                  viewBox="0 0 180 38"
                  className="pointer-events-none absolute inset-0 h-full w-full overflow-visible"
                >
                  <path
                    d={
                      euroCableB
                        ? "M 22 14 Q 90 -8 158 14"
                        : "M 64 14 Q 111 -6 158 14"
                    }
                    fill="none"
                    stroke={euroCableB ? "#22d3ee" : "#f59e0b"}
                    strokeWidth="2.6"
                    strokeLinecap="round"
                  />
                  <circle cx={euroCableB ? 22 : 64} cy="14" r="3" fill={euroCableB ? "#22d3ee" : "#f59e0b"} />
                  <circle cx="158" cy="14" r="3" fill={euroCableB ? "#22d3ee" : "#f59e0b"} />
                </svg>
              </button>
            </div>

            <button
              type="button"
              onClick={() => activateEra("eurorack", 2)}
              className={`dial-tactile dial-focus-ring mx-1 w-[calc(100%-0.5rem)] cursor-pointer rounded-[2px] border px-3 py-2 font-[family-name:var(--dial-font-mono)] text-[11px] font-bold tracking-[0.08em] uppercase transition ${
                activeTheme === "eurorack"
                  ? "border-[#fbbf24] bg-[#f59e0b] text-[#111318] shadow-[0_0_14px_rgba(245,158,11,0.4)]"
                  : "border-[#5d6780] bg-[#252a36] text-[#eef2f8] hover:border-[#f59e0b]"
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
          className={`dial-chamfer relative flex flex-col justify-between overflow-hidden border bg-[#0b121a] transition-all ${
            activeTheme === "avionics"
              ? "border-[#18e07a] shadow-[0_0_24px_rgba(24,224,122,0.28)]"
              : "border-[#2c445c]"
          }`}
        >
          {/* 4 Glowing HUD Corner Targeting Brackets [ ] */}
          <HudBracket corner="tl" />
          <HudBracket corner="tr" />
          <HudBracket corner="bl" />
          <HudBracket corner="br" />

          {/* Diagonal Yellow-Black Master Caution Hazard Strip */}
          <div className="dial-hazard-stripe h-2 w-full" />

          <div className="flex items-center justify-between border-b border-[#20364a] bg-[#0e1722] px-3.5 py-2">
            <div>
              <div className="font-[family-name:var(--dial-font-mono)] text-[11px] font-bold tracking-[0.14em] text-[#e2f2f0] uppercase">
                04 · AVIONICS
              </div>
              <div className="font-[family-name:var(--dial-font-mono)] text-[11px] font-bold text-[#18e07a]">
                MFD-900 HUD · NVIS
              </div>
            </div>
            <span className="border border-[#ffb020]/60 bg-[#ffb020]/15 px-1.5 py-0.5 font-[family-name:var(--dial-font-mono)] text-[11px] font-bold text-[#ffb020]">
              {avionicsArmed ? "ARMED" : "SAFE"}
            </span>
          </div>

          <div className="flex flex-1 flex-col justify-between gap-3 p-3.5">
            <div>
              <div className="text-xs font-semibold text-[#e2f2f0]">
                {lang === "vi" ? DIAL_THEME_META.avionics.eraVi : DIAL_THEME_META.avionics.era}
              </div>
              <p className="mt-1 text-[11px] leading-relaxed text-[#829cb3]">
                {lang === "vi" ? DIAL_THEME_META.avionics.taglineVi : DIAL_THEME_META.avionics.tagline}
              </p>
            </div>

            {/* Live NVIS HUD Pitch Ladder + Master Caution + Guarded Toggle */}
            <div className="flex flex-col gap-2 border border-[#22394e] bg-[#060c12] p-2.5">
              {/* Vector HUD Attitude Reticle */}
              <div className="relative overflow-hidden border border-[#18e07a]/35 bg-[#03080c] px-2 py-1.5">
                <svg viewBox="0 0 180 48" className="h-12 w-full">
                  <line x1="16" y1="24" x2="72" y2="24" stroke="#18e07a" strokeWidth="1.5" />
                  <line x1="108" y1="24" x2="164" y2="24" stroke="#18e07a" strokeWidth="1.5" />
                  <path d="M78 24 L85 24 L90 29 L95 24 L102 24" fill="none" stroke="#ffb020" strokeWidth="1.8" />
                  <line x1="58" y1="12" x2="78" y2="12" stroke="#18e07a" strokeOpacity="0.6" strokeWidth="1" />
                  <line x1="102" y1="12" x2="122" y2="12" stroke="#18e07a" strokeOpacity="0.6" strokeWidth="1" />
                  <line x1="58" y1="36" x2="78" y2="36" stroke="#18e07a" strokeOpacity="0.6" strokeWidth="1" />
                  <line x1="102" y1="36" x2="122" y2="36" stroke="#18e07a" strokeOpacity="0.6" strokeWidth="1" />
                  <text x="6" y="11" fill="#18e07a" fontSize="8" fontFamily="monospace">M 0.84</text>
                  <text x="130" y="11" fill="#18e07a" fontSize="8" fontFamily="monospace">34200</text>
                  <text x="72" y="45" fill="#18e07a" fontSize="7.5" fontFamily="monospace">HDG 274°</text>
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
                  className="dial-tactile flex flex-1 cursor-pointer items-center justify-between border border-[#ff3b30]/70 bg-[#ff3b30]/20 px-2 py-1.5 font-[family-name:var(--dial-font-mono)] text-[11px] font-bold tracking-wider text-[#ff736a] uppercase"
                >
                  <span>GUARD</span>
                  <span className="h-2.5 w-4 rounded-[1px] bg-[#ff3b30] shadow-[0_0_8px_#ff3b30]" />
                </button>
                <div className="flex items-center gap-1 border border-[#ffb020]/60 bg-[#ffb020]/15 px-2 py-1.5 font-[family-name:var(--dial-font-mono)] text-[11px] font-bold text-[#ffb020]">
                  <span>▲ CAUT</span>
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={() => activateEra("avionics", 3)}
              className={`dial-tactile dial-focus-ring w-full cursor-pointer border px-3 py-2 font-[family-name:var(--dial-font-mono)] text-[11px] font-bold tracking-[0.1em] uppercase transition ${
                activeTheme === "avionics"
                  ? "border-[#18e07a] bg-[#18e07a] text-[#04170e] shadow-[0_0_16px_rgba(24,224,122,0.4)]"
                  : "border-[#395c7a] bg-[#13202d] text-[#18e07a] hover:border-[#18e07a]"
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
          className={`relative flex flex-col justify-between overflow-hidden rounded-[20px] border-2 bg-[#04110b] transition-all ${
            activeTheme === "oscilloscope"
              ? "border-[#39ff88] shadow-[0_0_0_1px_#39ff88,0_0_26px_rgba(57,255,136,0.3)]"
              : "border-[#216645] shadow-[inset_0_0_24px_rgba(57,255,136,0.1),0_10px_24px_rgba(0,0,0,0.55)]"
          }`}
        >
          {/* Curved CRT Lab Header */}
          <div className="flex items-center justify-between border-b border-[#194f35] bg-[#061810] px-4 py-2.5">
            <div>
              <div
                className="font-[family-name:var(--dial-font-mono)] text-[11px] font-bold tracking-[0.12em] text-[#d9fce7] uppercase"
                style={{ textShadow: "0 0 8px rgba(57,255,136,0.45)" }}
              >
                05 · OSCILLOSCOPE
              </div>
              <div className="font-[family-name:var(--dial-font-mono)] text-[11px] font-semibold text-[#39ff88]">
                TEK-2465 CRT · P31
              </div>
            </div>
            <span className="h-2.5 w-2.5 rounded-full bg-[#39ff88] shadow-[0_0_10px_#39ff88]" />
          </div>

          <div className="flex flex-1 flex-col justify-between gap-3 p-3.5">
            <div>
              <div className="text-xs font-semibold text-[#d9fce7]">
                {lang === "vi" ? DIAL_THEME_META.oscilloscope.eraVi : DIAL_THEME_META.oscilloscope.era}
              </div>
              <p className="mt-1 text-[11px] leading-relaxed text-[#75b894]">
                {lang === "vi"
                  ? DIAL_THEME_META.oscilloscope.taglineVi
                  : DIAL_THEME_META.oscilloscope.tagline}
              </p>
            </div>

            {/* Live Curved CRT Graticule Tube + Vector Phosphor Waveform */}
            <div className="flex flex-col gap-2 rounded-[14px] border border-[#246e4a] bg-[#020a06] p-2 shadow-[inset_0_0_20px_rgba(57,255,136,0.14)]">
              <div className="relative overflow-hidden rounded-[10px] border border-[#1d5c3d] bg-[#010704]">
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
                      stroke="#39ff88"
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
                      stroke="#39ff88"
                      strokeOpacity={y === 36 ? "0.34" : "0.14"}
                      strokeWidth="1"
                    />
                  ))}
                  {/* Luminous Smooth Vector P31 Phosphor Trace */}
                  {scopeMode === "xy" ? (
                    <path
                      d="M100 10 C150 10 164 62 100 62 C36 62 50 10 100 10 M100 16 C140 36 140 36 100 56 C60 36 60 36 100 16"
                      fill="none"
                      stroke="#39ff88"
                      strokeWidth="2.1"
                      filter="url(#p31-glow)"
                    />
                  ) : (
                    <>
                      <path
                        d="M0 36 C16 8, 28 8, 42 36 C56 64, 68 64, 82 36 C96 8, 108 8, 122 36 C136 64, 148 64, 162 36 C176 8, 188 8, 200 36"
                        fill="none"
                        stroke="#39ff88"
                        strokeWidth="2.2"
                        filter="url(#p31-glow)"
                      />
                      {scopeMode === "ch2" && (
                        <path
                          d="M0 44 C24 14, 48 58, 72 28 C96 6, 120 62, 144 32 C168 12, 184 52, 200 28"
                          fill="none"
                          stroke="#38bdf8"
                          strokeWidth="1.7"
                          filter="url(#p31-glow)"
                        />
                      )}
                    </>
                  )}
                </svg>
                <span className="pointer-events-none absolute top-1 left-2 font-[family-name:var(--dial-font-mono)] text-[11px] font-bold text-[#39ff88]/85">
                  CH1 2.0ms
                </span>
                <span className="pointer-events-none absolute top-1 right-2 font-[family-name:var(--dial-font-mono)] text-[11px] font-bold text-[#38bdf8]">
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
                    className={`dial-tactile cursor-pointer rounded-[8px] border py-1 font-[family-name:var(--dial-font-mono)] text-[11px] font-bold uppercase ${
                      scopeMode === m
                        ? "border-[#39ff88] bg-[#39ff88]/20 text-[#39ff88] shadow-[0_0_8px_rgba(57,255,136,0.3)]"
                        : "border-[#1a4b32] bg-[#071910] text-[#6cb08c]"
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
              className={`dial-tactile dial-focus-ring w-full cursor-pointer rounded-[10px] border px-3 py-2 font-[family-name:var(--dial-font-mono)] text-[11px] font-bold tracking-[0.06em] uppercase transition ${
                activeTheme === "oscilloscope"
                  ? "border-[#39ff88] bg-[#39ff88] text-[#02170c] shadow-[0_0_18px_rgba(57,255,136,0.45)]"
                  : "border-[#2c7d55] bg-[#092116] text-[#39ff88] hover:border-[#39ff88]"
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
