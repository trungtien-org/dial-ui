import * as React from "react";
import {
  DIAL_THEMES,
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
      {/* Sticky Machined Hardware Topbar */}
      <header className="sticky top-0 z-40 border-b border-[var(--dial-border-strong)] bg-[var(--dial-surface)]/92 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-2.5 sm:px-6">
          {/* Brand + Section Nav */}
          <div className="flex flex-wrap items-center gap-4">
            <button
              type="button"
              onClick={() => {
                playSound("click");
                setTab("overview");
              }}
              className="dial-focus-ring flex cursor-pointer items-center gap-2.5 text-left"
            >
              <span className="flex h-8 w-8 items-center justify-center rounded-[var(--dial-radius-sm)] bg-[var(--dial-accent)] text-[var(--dial-accent-fg)] shadow-[var(--dial-shadow)]">
                <DialKnobIcon size={18} />
              </span>
              <span className="flex flex-col leading-none">
                <span className="font-[family-name:var(--dial-font-display)] text-base font-bold tracking-tight text-[var(--dial-fg)]">
                  dial-ui
                </span>
                <span className="font-[family-name:var(--dial-font-mono)] text-[9px] tracking-[0.14em] text-[var(--dial-muted)] uppercase">
                  TACTILE HARDWARE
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
                  className={`dial-focus-ring cursor-pointer rounded-[var(--dial-radius-sm)] px-2.5 py-1.5 text-xs font-semibold transition ${
                    tab === item.id
                      ? "bg-[var(--dial-recessed)] text-[var(--dial-accent)] shadow-inner"
                      : "text-[var(--dial-muted)] hover:text-[var(--dial-fg)]"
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
              className="dial-tactile dial-focus-ring inline-flex h-9 shrink-0 cursor-pointer items-center gap-1.5 rounded-[var(--dial-radius-sm)] border border-[var(--dial-border-strong)] bg-[var(--dial-surface-elevated)] px-2.5 font-[family-name:var(--dial-font-mono)] text-xs font-bold text-[var(--dial-fg)]"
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
              className={`shrink-0 cursor-pointer rounded-[var(--dial-radius-sm)] px-2.5 py-1 text-xs font-semibold ${
                tab === item.id
                  ? "bg-[var(--dial-accent)] text-[var(--dial-accent-fg)]"
                  : "text-[var(--dial-muted)]"
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>
      </header>

      {/* Main Content */}
      <main className="mx-auto flex w-full max-w-7xl flex-1 flex-col gap-16 px-4 py-10 sm:px-6 sm:py-12">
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

      {/* Machined Footer */}
      <footer className="border-t border-[var(--dial-border-strong)] bg-[var(--dial-surface)]">
        <div className="dial-grille h-2 w-full border-b border-[var(--dial-border)] opacity-40" />
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-4 py-6 text-xs text-[var(--dial-muted)] sm:px-6">
          <p className="max-w-xl leading-relaxed">{copy.footer.note}</p>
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
