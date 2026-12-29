import * as React from "react";
import {
  DIAL_THEMES,
  DIAL_THEME_META,
  DialProvider,
  DialToastProvider,
  ThemeConsole,
  useDial,
  type DialMode,
  type DialTheme,
} from "dial-ui";
import { DialKnobIcon, ExternalLinkIcon, GlobeIcon } from "dial-ui/icons";
import { ComponentsGallery } from "./components/ComponentsGallery";
import { EcosystemSection } from "./components/EcosystemSection";
import { FiveErasShowcase } from "./components/FiveErasShowcase";
import { HeroStage } from "./components/HeroStage";
import { StudiosSection } from "./components/StudiosSection";
import { TemplatesSection } from "./components/TemplatesSection";
import { COPY, type Lang } from "./i18n";

type SectionTab = "overview" | "components" | "studios" | "templates" | "ecosystem";

const ERA_RAIL_SPEC: Record<DialTheme, { bus: string; serial: string }> = {
  rams: { bus: "BRAUN FUNCTIONALISM · 1962", serial: "SN-SK4-066" },
  field: { bus: "CNC 6061-T6 + FLUSH OLED", serial: "SN-OP1F-24B" },
  eurorack: { bus: "3U MODULAR RACK · ±12V BUS", serial: "SN-84HP-3U" },
  avionics: { bus: "NVIS COCKPIT MFD · MIL-1553", serial: "SN-MFD-900" },
  oscilloscope: { bus: "P31 CRT VECTOR PHOSPHOR · 400MHz", serial: "SN-TEK-2465" },
};

function readInitialQuery(): {
  theme: DialTheme;
  mode: DialMode;
  lang: Lang;
  tab: SectionTab;
} {
  if (typeof window === "undefined") {
    return { theme: "rams", mode: "light", lang: "en", tab: "overview" };
  }
  const params = new URLSearchParams(window.location.search);
  const rawTheme = params.get("theme") as DialTheme | null;
  const rawMode = params.get("mode") as DialMode | null;
  const rawLang = params.get("lang") as Lang | null;
  const rawTab = params.get("tab") as SectionTab | null;

  return {
    theme: rawTheme && DIAL_THEMES.includes(rawTheme) ? rawTheme : "rams",
    mode: rawMode === "dark" || rawMode === "light" ? rawMode : "light",
    lang: rawLang === "vi" || rawLang === "en" ? rawLang : "en",
    tab:
      rawTab && ["overview", "components", "studios", "templates", "ecosystem"].includes(rawTab)
        ? rawTab
        : "overview",
  };
}

function ShowcaseShell({
  lang,
  setLang,
  tab,
  setTab,
}: {
  lang: Lang;
  setLang: (l: Lang) => void;
  tab: SectionTab;
  setTab: (t: SectionTab) => void;
}) {
  const { theme, mode, playSound } = useDial();
  const copy = COPY[lang];
  const meta = DIAL_THEME_META[theme];
  const rail = ERA_RAIL_SPEC[theme];

  React.useEffect(() => {
    if (typeof window === "undefined") return;
    const url = new URL(window.location.href);
    url.searchParams.set("theme", theme);
    url.searchParams.set("mode", mode);
    url.searchParams.set("lang", lang);
    url.searchParams.set("tab", tab);
    window.history.replaceState(null, "", url.toString());
  }, [theme, mode, lang, tab]);

  const navItems: Array<{ id: SectionTab; label: string }> = [
    { id: "overview", label: copy.nav.overview },
    { id: "components", label: copy.nav.components },
    { id: "studios", label: copy.nav.studios },
    { id: "templates", label: copy.nav.templates },
    { id: "ecosystem", label: copy.nav.ecosystem },
  ];

  const basePath = import.meta.env.BASE_URL || "/";

  return (
    <div className="dial-chassis flex min-h-screen flex-col">
      {/* Sticky Machined Hardware Instrument Console Topbar */}
      <header className="sticky top-0 z-40 border-b border-[var(--dial-border-strong)] bg-[var(--dial-surface)]/95 backdrop-blur-md">
        {/* Era-Adaptive Top Instrument Telemetry Rail */}
        <div
          className={`border-b border-[var(--dial-border)] px-4 py-1 sm:px-6 ${
            theme === "eurorack"
              ? "dial-brushed-metal bg-[var(--dial-recessed)]"
              : theme === "oscilloscope"
                ? "bg-[var(--dial-screen-bg)] text-[#39ff88]"
                : "bg-[var(--dial-recessed)]/85"
          }`}
        >
          <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 font-[family-name:var(--dial-font-mono)] text-[10px] font-semibold tracking-[0.12em] uppercase">
            <div className="flex min-w-0 items-center gap-2.5 truncate">
              <span
                aria-hidden="true"
                className="h-2 w-2 shrink-0 rounded-full bg-[var(--dial-success)] shadow-[0_0_7px_var(--dial-success)]"
              />
              <span className={theme === "oscilloscope" ? "text-[#39ff88]" : "text-[var(--dial-fg)]"}>
                PWR ON
              </span>
              <span className="opacity-40">|</span>
              <span className="font-bold text-[var(--dial-accent)]">{meta.modelCode}</span>
              <span className="hidden opacity-40 sm:inline">·</span>
              <span
                className={`hidden truncate sm:inline ${
                  theme === "oscilloscope" ? "text-[#39ff88]/80" : "text-[var(--dial-muted)]"
                }`}
              >
                {rail.bus}
              </span>
            </div>

            <div className="flex shrink-0 items-center gap-2.5">
              {theme === "rams" && (
                <span aria-hidden="true" className="dial-grille hidden h-2.5 w-16 sm:inline-block opacity-70" />
              )}
              {theme === "field" && (
                <span aria-hidden="true" className="hidden items-center gap-1 sm:inline-flex">
                  <span className="h-2 w-2 rounded-full bg-[#2e86ff]" />
                  <span className="h-2 w-2 rounded-full bg-[#e5a93b]" />
                  <span className="h-2 w-2 rounded-full bg-[#9ca3af]" />
                  <span className="h-2 w-2 rounded-full bg-[#ff5c28]" />
                </span>
              )}
              {theme === "avionics" && (
                <span aria-hidden="true" className="dial-hazard-stripe hidden h-2.5 w-16 sm:inline-block" />
              )}
              <span
                className={
                  theme === "oscilloscope" ? "text-[#39ff88]/80" : "text-[var(--dial-muted)]"
                }
              >
                {rail.serial}
              </span>
            </div>
          </div>
        </div>

        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-2.5 px-4 py-2 sm:px-6 xl:flex-nowrap">
          {/* Brand + Section Nav */}
          <div className="flex flex-wrap items-center gap-3 xl:flex-nowrap">
            <button
              type="button"
              onClick={() => {
                playSound("click");
                setTab("overview");
              }}
              className="dial-focus-ring flex cursor-pointer items-center gap-2.5 text-left"
            >
              <span className="dial-btn flex h-8 w-8 items-center justify-center border border-[var(--dial-accent)] bg-[var(--dial-accent)] text-[var(--dial-accent-fg)] shadow-[var(--dial-shadow)]">
                <DialKnobIcon size={18} />
              </span>
              <span className="flex shrink-0 flex-col leading-none">
                <span className="font-[family-name:var(--dial-font-display)] text-base font-bold tracking-tight text-[var(--dial-fg)]">
                  dial-ui
                </span>
                <span className="whitespace-nowrap font-[family-name:var(--dial-font-mono)] text-[9px] tracking-[0.12em] text-[var(--dial-muted)] uppercase">
                  {meta.modelCode}
                </span>
              </span>
            </button>

            <nav aria-label="Primary sections" className="hidden items-center gap-1 md:flex">
              {navItems.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    playSound("click");
                    setTab(item.id);
                  }}
                  className={`dial-btn dial-focus-ring shrink-0 cursor-pointer px-2 py-1 text-[11px] font-semibold !tracking-[0.02em] transition ${
                    tab === item.id
                      ? "border-[var(--dial-border-strong)] bg-[var(--dial-recessed)] text-[var(--dial-accent)] shadow-inner"
                      : "border-transparent bg-transparent text-[var(--dial-muted)] hover:text-[var(--dial-fg)]"
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </nav>
          </div>

          {/* Right Hardware Controls: ThemeConsole + EN/VI toggle */}
          <div className="flex w-full items-center justify-between gap-2 sm:w-auto">
            <ThemeConsole compact className="min-w-0 flex-1 sm:flex-initial" />

            <button
              type="button"
              onClick={() => {
                playSound("detent", lang === "en" ? 0.8 : 0.3);
                setLang(lang === "en" ? "vi" : "en");
              }}
              aria-label="Switch language EN / VI"
              data-variant="secondary"
              className="dial-btn dial-tactile dial-focus-ring inline-flex h-9 shrink-0 cursor-pointer items-center gap-1.5 border border-[var(--dial-border-strong)] bg-[var(--dial-surface-elevated)] px-2.5 font-[family-name:var(--dial-font-mono)] text-xs font-bold text-[var(--dial-fg)]"
            >
              <GlobeIcon size={14} />
              <span>{lang === "en" ? "VI" : "EN"}</span>
            </button>
          </div>
        </div>

        {/* Mobile Section Nav */}
        <div className="flex items-center gap-1 overflow-x-auto border-t border-[var(--dial-border)] px-4 py-1.5 md:hidden">
          {navItems.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                playSound("click");
                setTab(item.id);
              }}
              className={`dial-btn shrink-0 cursor-pointer px-2.5 py-1 text-xs font-semibold ${
                tab === item.id
                  ? "border-[var(--dial-accent)] bg-[var(--dial-accent)] text-[var(--dial-accent-fg)]"
                  : "border-transparent bg-transparent text-[var(--dial-muted)]"
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>
      </header>

      {/* Main Content */}
      <main className="mx-auto flex w-full max-w-7xl flex-1 flex-col gap-16 px-4 py-8 sm:px-6 sm:py-10">
        {tab === "overview" && (
          <>
            <HeroStage
              copy={copy.hero}
              onExploreStudios={() => setTab("studios")}
              onExploreComponents={() => setTab("components")}
            />
            <FiveErasShowcase copy={copy.eras} lang={lang} />
            <StudiosSection copy={copy.studios} lang={lang} />
          </>
        )}
        {tab === "components" && (
          <ComponentsGallery
            copy={copy.components}
            lang={lang}
            onOpenStudios={() => setTab("studios")}
            onOpenTemplates={() => setTab("templates")}
          />
        )}
        {tab === "studios" && <StudiosSection copy={copy.studios} lang={lang} />}
        {tab === "templates" && <TemplatesSection copy={copy.templates} lang={lang} />}
        {tab === "ecosystem" && <EcosystemSection copy={copy.ecosystem} lang={lang} />}
      </main>

      {/* Machined Instrument Footer */}
      <footer className="border-t border-[var(--dial-border-strong)] bg-[var(--dial-surface)]">
        {theme === "avionics" ? (
          <div aria-hidden="true" className="dial-hazard-stripe h-1.5 w-full" />
        ) : (
          <div aria-hidden="true" className="dial-grille h-2 w-full border-b border-[var(--dial-border)] opacity-45" />
        )}
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-4 py-6 text-xs text-[var(--dial-muted)] sm:px-6">
          <div className="flex flex-col gap-1">
            <span className="font-[family-name:var(--dial-font-mono)] text-[10px] font-bold tracking-[0.14em] text-[var(--dial-fg)] uppercase">
              DIAL-UI · {meta.modelCode} · {rail.serial}
            </span>
            <p className="max-w-xl leading-relaxed">{copy.footer.note}</p>
          </div>
          <div className="flex flex-wrap items-center gap-4 font-[family-name:var(--dial-font-mono)] text-[11px] font-semibold">
            <a
              href={`${basePath}r/registry.json`}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1 text-[var(--dial-fg)] hover:text-[var(--dial-accent)]"
            >
              {copy.footer.links.registry} <ExternalLinkIcon size={12} />
            </a>
            <a
              href={`${basePath}llms.txt`}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1 text-[var(--dial-fg)] hover:text-[var(--dial-accent)]"
            >
              {copy.footer.links.llms} <ExternalLinkIcon size={12} />
            </a>
            <a
              href="https://github.com/trungtien-org/dial-ui"
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1 text-[var(--dial-fg)] hover:text-[var(--dial-accent)]"
            >
              {copy.footer.links.github} <ExternalLinkIcon size={12} />
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
}

export function App() {
  const initial = React.useMemo(() => readInitialQuery(), []);
  const [lang, setLang] = React.useState<Lang>(initial.lang);
  const [tab, setTab] = React.useState<SectionTab>(initial.tab);

  return (
    <DialProvider
      defaultTheme={initial.theme}
      defaultMode={initial.mode}
      defaultSound
      target="root"
    >
      <DialToastProvider>
        <ShowcaseShell lang={lang} setLang={setLang} tab={tab} setTab={setTab} />
      </DialToastProvider>
    </DialProvider>
  );
}
