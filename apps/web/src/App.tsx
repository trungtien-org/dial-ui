import * as React from "react";
import {
  Button,
  DIAL_THEMES,
  DIAL_THEME_META,
  DialProvider,
  DialToastProvider,
  FieldRecorder,
  ThemeConsole,
  useDial,
  type DialMode,
  type DialTheme,
} from "dial-ui";
import { DialKnobIcon, ExternalLinkIcon, GlobeIcon } from "dial-ui/icons";
import { ALL_SHOWCASE_ITEMS } from "./catalog";
import { ComponentsGallery } from "./components/ComponentsGallery";
import { EcosystemSection } from "./components/EcosystemSection";
import { FiveErasShowcase } from "./components/FiveErasShowcase";
import { HeroStage } from "./components/HeroStage";
import { MicroBenchSection } from "./components/MicroBenchSection";
import { StudiosSection } from "./components/StudiosSection";
import { TemplatesSection } from "./components/TemplatesSection";
import { COPY, type Lang } from "./i18n";
import { ComponentDetailPage } from "./pages/ComponentDetailPage";
import { IconsPage } from "./pages/IconsPage";
import { NotFoundPage } from "./pages/NotFoundPage";
import { ReleasesPage } from "./pages/ReleasesPage";
import { buildHref, parseRoute, type AppRoute } from "./router";

const ERA_RAIL_SPEC: Record<DialTheme, { bus: string; serial: string }> = {
  rams: { bus: "BRAUN FUNCTIONALISM · 1962", serial: "SN-SK4-066" },
  field: { bus: "CNC 6061-T6 + FLUSH OLED", serial: "SN-OP1F-24B" },
  eurorack: { bus: "3U MODULAR RACK · ±12V BUS", serial: "SN-84HP-3U" },
  avionics: { bus: "NVIS COCKPIT MFD · MIL-1553", serial: "SN-MFD-900" },
  oscilloscope: { bus: "P31 CRT VECTOR PHOSPHOR · 400MHz", serial: "SN-TEK-2465" },
};

function readInitialSettings(): {
  theme: DialTheme;
  mode: DialMode;
  lang: Lang;
  route: AppRoute;
} {
  if (typeof window === "undefined") {
    return { theme: "rams", mode: "light", lang: "en", route: { page: "home" } };
  }
  const params = new URLSearchParams(window.location.search);
  const rawTheme = params.get("theme") as DialTheme | null;
  const rawMode = params.get("mode") as DialMode | null;
  const rawLang = params.get("lang") as Lang | null;

  return {
    theme: rawTheme && DIAL_THEMES.includes(rawTheme) ? rawTheme : "rams",
    mode: rawMode === "dark" || rawMode === "light" ? rawMode : "light",
    lang: rawLang === "vi" || rawLang === "en" ? rawLang : "en",
    route: parseRoute(window.location.pathname, window.location.search),
  };
}

function ShowcaseShell({
  lang,
  setLang,
  route,
  setRoute,
}: {
  lang: Lang;
  setLang: (l: Lang) => void;
  route: AppRoute;
  setRoute: (r: AppRoute) => void;
}) {
  const { theme, mode, playSound } = useDial();
  const copy = COPY[lang];
  const meta = DIAL_THEME_META[theme];
  const rail = ERA_RAIL_SPEC[theme];

  const navigate = React.useCallback(
    (targetPath: string) => {
      if (typeof window === "undefined") return;
      const params = new URLSearchParams();
      params.set("theme", theme);
      params.set("mode", mode);
      params.set("lang", lang);
      const search = `?${params.toString()}`;
      const href = buildHref(targetPath, search);
      window.history.pushState(null, "", href);
      setRoute(parseRoute(window.location.pathname, window.location.search));
      window.scrollTo({ top: 0, behavior: "auto" });
    },
    [lang, mode, setRoute, theme],
  );

  // Listen for browser back/forward navigation
  React.useEffect(() => {
    const onPopState = () => {
      setRoute(parseRoute(window.location.pathname, window.location.search));
    };
    window.addEventListener("popstate", onPopState);
    return () => window.removeEventListener("popstate", onPopState);
  }, [setRoute]);

  // Sync <html lang>, <title>, and URL query params (theme/mode/lang)
  React.useEffect(() => {
    if (typeof document !== "undefined") {
      document.documentElement.lang = lang;
      const pageLabel =
        route.page === "docs"
          ? `${route.slug} · dial-ui`
          : route.page === "releases"
            ? `${copy.nav.releases} · dial-ui`
            : route.page === "not-found"
              ? "404 · dial-ui"
              : lang === "vi"
                ? "dial-ui — Thư viện UI Phần cứng Xúc giác & Synth (v2.4)"
                : "dial-ui — Tactile Hardware & Synth UI Library (v2.4)";
      document.title = pageLabel;
    }

    if (typeof window !== "undefined") {
      const url = new URL(window.location.href);
      url.searchParams.delete("tab");
      url.searchParams.set("theme", theme);
      url.searchParams.set("mode", mode);
      url.searchParams.set("lang", lang);
      window.history.replaceState(null, "", url.toString());
    }
  }, [copy.nav.releases, lang, mode, route, theme]);

  const navItems: Array<{ page: AppRoute["page"]; path: string; label: string }> = [
    { page: "home", path: "/", label: copy.nav.overview },
    { page: "components", path: "/components", label: copy.nav.components },
    { page: "blocks", path: "/blocks", label: copy.nav.blocks },
    { page: "studios", path: "/studios", label: copy.nav.studios },
    { page: "templates", path: "/templates", label: copy.nav.templates },
    { page: "icons", path: "/icons", label: copy.nav.icons },
    { page: "skills", path: "/skills", label: copy.nav.skills },
    { page: "releases", path: "/releases", label: copy.nav.releases },
  ];

  const basePath = import.meta.env.BASE_URL || "/";
  const isDocValid =
    route.page === "docs" && ALL_SHOWCASE_ITEMS.some((i) => i.slug === route.slug);

  return (
    <div className="dial-chassis flex min-h-dvh flex-col overflow-x-clip">
      {/* Sticky Machined Hardware Instrument Console Topbar */}
      <header className="sticky top-0 z-40 border-b border-[var(--dial-border-strong)] bg-[var(--dial-surface)]/95 backdrop-blur-md">
        {/* Era-Adaptive Top Instrument Telemetry Rail (desktop/tablet) */}
        <div
          className={`hidden border-b border-[var(--dial-border)] px-3 py-0.5 sm:block sm:px-6 sm:py-1 ${
            theme === "eurorack"
              ? "dial-brushed-metal bg-[var(--dial-recessed)]"
              : theme === "oscilloscope"
                ? "bg-[var(--dial-screen-bg)] text-[var(--dial-screen-fg)]"
                : "bg-[var(--dial-recessed)]/85"
          }`}
        >
          <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 font-[family-name:var(--dial-font-mono)] text-[11px] font-semibold leading-tight tracking-[0.08em] uppercase sm:tracking-[0.1em]">
            <div className="flex min-w-0 items-center gap-2 truncate sm:gap-2.5">
              <span
                aria-hidden="true"
                className="h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--dial-success)] shadow-[0_0_7px_var(--dial-success)] sm:h-2 sm:w-2"
              />
              <span className={theme === "oscilloscope" ? "text-[var(--dial-screen-fg)]" : "text-[var(--dial-fg)]"}>
                PWR ON
              </span>
              <span className="opacity-40">|</span>
              <span className={theme === "oscilloscope" ? "font-bold text-[var(--dial-screen-fg)]" : "font-bold text-[var(--dial-accent)]"}>
                {meta.modelCode}
              </span>
              <span className="hidden opacity-40 sm:inline">·</span>
              <span
                className={`hidden truncate sm:inline ${
                  theme === "oscilloscope" ? "text-[var(--dial-screen-fg)]/80" : "text-[var(--dial-muted)]"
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
                  <span className="h-2 w-2 rounded-full bg-[var(--dial-accent-2)]" />
                  <span className="h-2 w-2 rounded-full bg-[var(--dial-accent-3)]" />
                  <span className="h-2 w-2 rounded-full bg-[var(--dial-accent-4)]" />
                  <span className="h-2 w-2 rounded-full bg-[var(--dial-accent)]" />
                </span>
              )}
              {theme === "avionics" && (
                <span aria-hidden="true" className="dial-hazard-stripe hidden h-2.5 w-16 sm:inline-block" />
              )}
              <span
                className={
                  theme === "oscilloscope" ? "text-[var(--dial-screen-fg)]/85" : "text-[var(--dial-muted)]"
                }
              >
                {rail.serial}
              </span>
            </div>
          </div>
        </div>

        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-x-2 gap-y-1.5 px-3 py-1.5 sm:flex-nowrap sm:gap-2.5 sm:px-6 sm:py-2">
          {/* Brand */}
          <a
            href={buildHref("/")}
            onClick={(e) => {
              e.preventDefault();
              playSound("click");
              navigate("/");
            }}
            className="dial-focus-ring order-1 flex shrink-0 cursor-pointer items-center gap-2 text-left sm:gap-2.5"
          >
            <span className="dial-btn flex h-7 w-7 items-center justify-center border border-[var(--dial-accent)] bg-[var(--dial-accent)] text-[var(--dial-accent-fg)] shadow-[var(--dial-shadow)] sm:h-8 sm:w-8">
              <DialKnobIcon size={16} />
            </span>
            <span className="flex shrink-0 items-baseline gap-1.5 leading-none sm:flex-col sm:items-start sm:gap-0">
              <span className="font-[family-name:var(--dial-font-display)] text-sm font-bold tracking-tight text-[var(--dial-fg)] sm:text-base">
                dial-ui
              </span>
              <span className="whitespace-nowrap font-[family-name:var(--dial-font-mono)] text-[11px] tracking-[0.06em] text-[var(--dial-muted)] uppercase sm:tracking-[0.08em]">
                v2.4<span className="hidden sm:inline"> · {meta.modelCode}</span>
              </span>
            </span>
          </a>

          {/* Era Switcher Toolbar (full-width row 2 on mobile, inline on desktop) */}
          <ThemeConsole
            compact
            className="order-3 w-full min-w-0 sm:order-2 sm:ml-auto sm:w-auto sm:flex-initial"
          />

          {/* EN/VI Toggle (row 1 right on mobile, far right on desktop) */}
          <button
            type="button"
            onClick={() => {
              playSound("detent", lang === "en" ? 0.8 : 0.3);
              setLang(lang === "en" ? "vi" : "en");
            }}
            aria-label="Switch language EN / VI"
            data-variant="secondary"
            className="dial-btn dial-tactile dial-focus-ring order-2 inline-flex h-7 shrink-0 cursor-pointer items-center gap-1 border border-[var(--dial-border-strong)] bg-[var(--dial-surface-elevated)] px-2 font-[family-name:var(--dial-font-mono)] text-[11px] font-bold text-[var(--dial-fg)] sm:order-3 sm:h-9 sm:gap-1.5 sm:px-2.5 sm:text-xs"
          >
            <GlobeIcon size={13} />
            <span>{lang === "en" ? "VI" : "EN"}</span>
          </button>
        </div>

        {/* Dedicated Primary Navigation Rail (single scrollable row on mobile 390px) */}
        <nav
          aria-label="Primary sections"
          className="border-t border-[var(--dial-border)] bg-[var(--dial-surface)]/80 px-3 py-1 sm:px-6 sm:py-1.5"
        >
          <div className="mx-auto flex max-w-7xl flex-nowrap items-center gap-1 overflow-x-auto">
            {navItems.map((item) => {
              const isCurrent =
                route.page === item.page ||
                (route.page === "docs" && item.page === "components");
              return (
                <a
                  key={item.path}
                  href={buildHref(item.path)}
                  aria-current={isCurrent ? "page" : undefined}
                  onClick={(e) => {
                    e.preventDefault();
                    playSound("click");
                    navigate(item.path);
                  }}
                  className={`dial-btn dial-focus-ring shrink-0 cursor-pointer whitespace-nowrap px-2.5 py-1 text-[11px] font-semibold transition-colors ${
                    isCurrent
                      ? "border-[var(--dial-accent)] bg-[var(--dial-accent)] text-[var(--dial-accent-fg)] shadow-[var(--dial-shadow)]"
                      : "border-transparent bg-transparent text-[var(--dial-muted)] hover:text-[var(--dial-fg)]"
                  }`}
                >
                  {item.label}
                </a>
              );
            })}
          </div>
        </nav>
      </header>

      {/* Main Content */}
      <main className="mx-auto flex w-full max-w-7xl flex-1 flex-col gap-16 px-4 py-8 sm:px-6 sm:py-10">
        {route.page === "home" && (
          <>
            <HeroStage
              copy={copy.hero}
              onExploreStudios={() => navigate("/studios")}
              onExploreComponents={() => navigate("/components")}
            />
            <FiveErasShowcase copy={copy.eras} lang={lang} />

            {/* v2.4 Micro-Components Hardware Bench */}
            <MicroBenchSection lang={lang} onNavigate={navigate} />

            {/* Spotlight: FieldRecorder Block */}
            <section className="grid items-center gap-6 lg:grid-cols-12">
              <div className="flex flex-col gap-3 lg:col-span-5">
                <span className="dial-etched">
                  {lang === "vi" ? "KHỐI NỔI BẬT v2.3 · TP-7 + TỐC ĐỘ BĂNG" : "FEATURED IN v2.3 · TP-7 + TAPE SPEED"}
                </span>
                <h2 className="font-[family-name:var(--dial-font-display)] text-2xl font-bold tracking-tight text-[var(--dial-fg)] sm:text-3xl">
                  {lang === "vi"
                    ? "FieldRecorder — Máy ghi âm cuộn băng quay thật."
                    : "FieldRecorder — Motorized tape platter & synth memo deck."}
                </h2>
                <p className="text-sm text-[var(--dial-muted)] leading-relaxed">
                  {lang === "vi"
                    ? "Nhấn REC để thu chuỗi nốt nhạc từ 4 phím pad, đổi tốc độ băng 0.5×/1×/1.5× và nhấn PLAY để xem cuộn băng kim loại xoay thật với thanh VU 16 đoạn — giữ vào đĩa để phanh băng."
                    : "Press REC and tap the 4 synth memo pads to capture a take, switch tape speed (0.5x / 1x / 1.5x), and hit PLAY to watch the brushed aluminum reel spin with live 16-segment VU metering and platter braking."}
                </p>
                <div className="flex flex-wrap gap-2 pt-1">
                  <Button
                    variant="primary"
                    size="sm"
                    onClick={() => navigate("/docs/field-recorder")}
                  >
                    {lang === "vi" ? "Xem tài liệu FieldRecorder" : "Open FieldRecorder Docs"}
                  </Button>
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={() => navigate("/blocks")}
                  >
                    {lang === "vi" ? "Xem toàn bộ 45 Khối" : "Browse All 45 Blocks"}
                  </Button>
                </div>
              </div>
              <div className="lg:col-span-7">
                <FieldRecorder />
              </div>
            </section>

            <StudiosSection copy={copy.studios} lang={lang} />
          </>
        )}

        {route.page === "components" && (
          <ComponentsGallery
            copy={copy.components}
            lang={lang}
            onOpenDocs={(slug) => navigate(`/docs/${slug}`)}
            onOpenStudios={() => navigate("/studios")}
            onOpenTemplates={() => navigate("/templates")}
          />
        )}

        {route.page === "blocks" && (
          <ComponentsGallery
            copy={copy.components}
            lang={lang}
            blocksOnly
            initialFilter="all"
            onOpenDocs={(slug) => navigate(`/docs/${slug}`)}
            onOpenStudios={() => navigate("/studios")}
            onOpenTemplates={() => navigate("/templates")}
          />
        )}

        {route.page === "docs" &&
          (isDocValid ? (
            <ComponentDetailPage
              slug={route.slug}
              lang={lang}
              onNavigate={navigate}
            />
          ) : (
            <NotFoundPage path={`/docs/${route.slug}`} lang={lang} onNavigate={navigate} />
          ))}

        {route.page === "studios" && (
          <>
            <StudiosSection copy={copy.studios} lang={lang} />
            <section className="flex flex-col gap-4">
              <span className="dial-etched">
                {lang === "vi" ? "TRẠM GHI ÂM DI ĐỘNG · FIELD RECORDER" : "PORTABLE TAPE BENCH · FIELD RECORDER"}
              </span>
              <FieldRecorder />
            </section>
          </>
        )}

        {route.page === "templates" && (
          <TemplatesSection copy={copy.templates} lang={lang} />
        )}

        {route.page === "icons" && <IconsPage lang={lang} />}

        {route.page === "skills" && (
          <EcosystemSection copy={copy.ecosystem} lang={lang} />
        )}

        {route.page === "releases" && (
          <ReleasesPage lang={lang} onNavigate={navigate} />
        )}

        {route.page === "not-found" && (
          <NotFoundPage path={route.path} lang={lang} onNavigate={navigate} />
        )}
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
            <span className="font-[family-name:var(--dial-font-mono)] text-[11px] font-bold tracking-[0.14em] text-[var(--dial-fg)] uppercase">
              DIAL-UI v2.4.0 · {meta.modelCode} · {rail.serial}
            </span>
            <p className="max-w-xl leading-relaxed">{copy.footer.note}</p>
          </div>
          <div className="flex flex-wrap items-center gap-4 font-[family-name:var(--dial-font-mono)] text-[11px] font-semibold">
            <a
              href={buildHref("/releases")}
              onClick={(e) => {
                e.preventDefault();
                navigate("/releases");
              }}
              className="dial-focus-ring inline-flex items-center gap-1 text-[var(--dial-fg)] hover:text-[var(--dial-accent)]"
            >
              {copy.footer.links.releases}
            </a>
            <a
              href={`${basePath}r/registry.json`}
              target="_blank"
              rel="noreferrer"
              className="dial-focus-ring inline-flex items-center gap-1 text-[var(--dial-fg)] hover:text-[var(--dial-accent)]"
            >
              {copy.footer.links.registry} <ExternalLinkIcon size={12} />
            </a>
            <a
              href={`${basePath}llms.txt`}
              target="_blank"
              rel="noreferrer"
              className="dial-focus-ring inline-flex items-center gap-1 text-[var(--dial-fg)] hover:text-[var(--dial-accent)]"
            >
              {copy.footer.links.llms} <ExternalLinkIcon size={12} />
            </a>
            <a
              href="https://github.com/trungtien-org/dial-ui"
              target="_blank"
              rel="noreferrer"
              className="dial-focus-ring inline-flex items-center gap-1 text-[var(--dial-fg)] hover:text-[var(--dial-accent)]"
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
  const initial = React.useMemo(() => readInitialSettings(), []);
  const [lang, setLang] = React.useState<Lang>(initial.lang);
  const [route, setRoute] = React.useState<AppRoute>(initial.route);

  return (
    <DialProvider
      defaultTheme={initial.theme}
      defaultMode={initial.mode}
      defaultSound={false}
      target="root"
    >
      <DialToastProvider>
        <ShowcaseShell lang={lang} setLang={setLang} route={route} setRoute={setRoute} />
      </DialToastProvider>
    </DialProvider>
  );
}
