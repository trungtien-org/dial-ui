import * as React from "react";
import {
  Button,
  CopyField,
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
import {
  CloseIcon,
  DialKnobIcon,
  ExternalLinkIcon,
  GlobeIcon,
  MenuIcon,
  MoonIcon,
  MuteIcon,
  SunIcon,
  VolumeIcon,
} from "dial-ui/icons";
import { ALL_SHOWCASE_ITEMS } from "./catalog";
import registryMeta from "./catalog/registry-meta.json";
import { INVENTORY_STATS } from "./catalog/stats";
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

const PUBLIC_ORIGIN = "https://trungtien-org.github.io/dial-ui";
const META_MAP = registryMeta as Record<string, { title?: string }>;
const VALID_DOC_SLUGS = new Set(Object.keys(META_MAP));

function readStored(key: string): string | null {
  try {
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
}

function writeStored(key: string, value: string) {
  try {
    window.localStorage.setItem(key, value);
  } catch {
    // ignore private-mode quota errors
  }
}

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
  const rawTheme = (params.get("theme") ?? readStored("dial-ui:theme")) as DialTheme | null;
  const rawMode = (params.get("mode") ?? readStored("dial-ui:mode")) as DialMode | null;
  const rawLang = (params.get("lang") ?? readStored("dial-ui:lang")) as Lang | null;

  return {
    theme: rawTheme && DIAL_THEMES.includes(rawTheme) ? rawTheme : "rams",
    mode: rawMode === "dark" || rawMode === "light" ? rawMode : "light",
    lang: rawLang === "vi" || rawLang === "en" ? rawLang : "en",
    route: parseRoute(window.location.pathname, window.location.search),
  };
}

function canonicalForRoute(route: AppRoute, isDocValid: boolean): string | null {
  switch (route.page) {
    case "home":
      return `${PUBLIC_ORIGIN}/`;
    case "components":
      return `${PUBLIC_ORIGIN}/components`;
    case "blocks":
      return `${PUBLIC_ORIGIN}/blocks`;
    case "studios":
      return `${PUBLIC_ORIGIN}/studios`;
    case "templates":
      return `${PUBLIC_ORIGIN}/templates`;
    case "icons":
      return `${PUBLIC_ORIGIN}/icons`;
    case "skills":
      return `${PUBLIC_ORIGIN}/skills`;
    case "releases":
      return `${PUBLIC_ORIGIN}/releases`;
    case "docs":
      return isDocValid ? `${PUBLIC_ORIGIN}/docs/${route.slug}` : null;
    case "not-found":
      return null;
  }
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
  const { theme, setTheme, mode, toggleMode, sound, setSound, playSound } = useDial();
  const copy = COPY[lang];
  const meta = DIAL_THEME_META[theme];
  const [mobileMenuOpen, setMobileMenuOpen] = React.useState(false);
  const menuBtnRef = React.useRef<HTMLButtonElement | null>(null);

  const isDocValid = route.page === "docs" && VALID_DOC_SLUGS.has(route.slug);

  const navigate = React.useCallback(
    (targetPath: string) => {
      if (typeof window === "undefined") return;
      setMobileMenuOpen(false);
      const params = new URLSearchParams();
      params.set("theme", theme);
      params.set("mode", mode);
      params.set("lang", lang);
      const href = buildHref(targetPath, `?${params.toString()}`);
      window.history.pushState(null, "", href);
      setRoute(parseRoute(window.location.pathname, window.location.search));
      window.scrollTo({ top: 0, behavior: "auto" });
    },
    [lang, mode, setRoute, theme],
  );

  React.useEffect(() => {
    if (!mobileMenuOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setMobileMenuOpen(false);
        menuBtnRef.current?.focus();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [mobileMenuOpen]);

  // Listen for browser back/forward navigation & sync query settings
  React.useEffect(() => {
    const onPopState = () => {
      const params = new URLSearchParams(window.location.search);
      const qTheme = params.get("theme") as DialTheme | null;
      const qMode = params.get("mode") as DialMode | null;
      const qLang = params.get("lang") as Lang | null;
      if (qTheme && DIAL_THEMES.includes(qTheme)) setTheme(qTheme);
      if ((qMode === "light" || qMode === "dark") && qMode !== mode) toggleMode();
      if (qLang === "vi" || qLang === "en") setLang(qLang);
      setRoute(parseRoute(window.location.pathname, window.location.search));
    };
    window.addEventListener("popstate", onPopState);
    return () => window.removeEventListener("popstate", onPopState);
  }, [mode, setLang, setRoute, setTheme, toggleMode]);

  // Persist user preference & sync <html lang>, <title>, canonical, and URL params
  React.useEffect(() => {
    writeStored("dial-ui:theme", theme);
    writeStored("dial-ui:mode", mode);
    writeStored("dial-ui:lang", lang);

    if (typeof document !== "undefined") {
      document.documentElement.lang = lang;
      const docTitle =
        route.page === "docs"
          ? (ALL_SHOWCASE_ITEMS.find((i) => i.slug === route.slug)?.title ??
            META_MAP[route.slug]?.title ??
            route.slug)
          : null;
      const pageTitle =
        route.page === "docs" && isDocValid
          ? `${docTitle} (${route.slug}) — dial-ui`
          : route.page === "components"
            ? `${copy.nav.components} — dial-ui`
            : route.page === "blocks"
              ? `${copy.nav.blocks} — dial-ui`
              : route.page === "studios"
                ? `${copy.nav.studios} — dial-ui`
                : route.page === "templates"
                  ? `${copy.nav.templates} — dial-ui`
                  : route.page === "icons"
                    ? `${copy.nav.icons} — dial-ui`
                    : route.page === "skills"
                      ? `${copy.nav.skills} — dial-ui`
                      : route.page === "releases"
                        ? `${copy.nav.releases} — dial-ui`
                        : route.page === "not-found" || (route.page === "docs" && !isDocValid)
                          ? "404 — Signal Path Not Found · dial-ui"
                          : lang === "vi"
                            ? "dial-ui — Thư viện UI Phần cứng Xúc giác & Synth"
                            : "dial-ui — Tactile Hardware & Synth UI Library";
      document.title = pageTitle;

      const canonical = canonicalForRoute(route, isDocValid);
      let canonicalEl = document.querySelector<HTMLLinkElement>('link[rel="canonical"]');
      if (canonical) {
        if (!canonicalEl) {
          canonicalEl = document.createElement("link");
          canonicalEl.rel = "canonical";
          document.head.appendChild(canonicalEl);
        }
        canonicalEl.href = canonical;
      } else if (canonicalEl) {
        canonicalEl.remove();
      }
    }

    if (typeof window !== "undefined") {
      const url = new URL(window.location.href);
      url.searchParams.delete("tab");
      url.searchParams.set("theme", theme);
      url.searchParams.set("mode", mode);
      url.searchParams.set("lang", lang);
      window.history.replaceState(null, "", url.toString());
    }
  }, [copy.nav, isDocValid, lang, mode, route, theme]);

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

  return (
    <div className="dial-chassis flex min-h-dvh flex-col overflow-x-clip">
      {/* Flat-Machined Single-Tier Studio Header (zero chunky shadows) */}
      <header className="sticky top-0 z-40 border-b border-[var(--dial-border)] bg-[var(--dial-surface)]/95 backdrop-blur-sm">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-1.5 px-3 py-2 sm:gap-2 sm:px-6 xl:gap-4">
          {/* Brand */}
          <a
            href={buildHref("/")}
            onClick={(e) => {
              e.preventDefault();
              playSound("click");
              navigate("/");
            }}
            className="dial-focus-ring flex shrink-0 cursor-pointer items-center gap-2 text-left"
          >
            <span className="flex h-7 w-7 items-center justify-center rounded-[var(--dial-radius-sm)] bg-[var(--dial-accent)] text-[var(--dial-accent-fg)]">
              <DialKnobIcon size={15} />
            </span>
            <span className="font-[family-name:var(--dial-font-display)] text-sm font-bold tracking-tight text-[var(--dial-fg)] sm:text-base">
              dial-ui
            </span>
          </a>

          {/* Desktop Inline Navigation (xl+ single-row header, calm underline/tonal active state) */}
          <nav
            aria-label="Primary sections"
            className="hidden items-center gap-0.5 xl:flex"
          >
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
                  className={`dial-focus-ring shrink-0 cursor-pointer whitespace-nowrap rounded-[var(--dial-radius-sm)] px-2.5 py-1.5 text-xs font-semibold transition-colors ${
                    isCurrent
                      ? "bg-[var(--dial-recessed)] text-[var(--dial-fg)]"
                      : "text-[var(--dial-muted)] hover:bg-[var(--dial-recessed)]/55 hover:text-[var(--dial-fg)]"
                  }`}
                >
                  {item.label}
                </a>
              );
            })}
          </nav>

          {/* Right Controls: Desktop ThemeConsole; Narrow Viewports Era Select + Mode + VI/EN + Labeled Menu */}
          <div className="flex min-w-0 items-center gap-1 sm:gap-1.5">
            <ThemeConsole compact className="hidden lg:inline-flex" />

            {/* Compact Era Selector & Mode Toggle (< lg) */}
            <div className="flex items-center gap-1 lg:hidden">
              <label className="sr-only" htmlFor="mobile-era-select">
                {lang === "vi" ? "Chọn kỷ nguyên phần cứng" : "Select hardware era"}
              </label>
              <select
                id="mobile-era-select"
                value={theme}
                onChange={(e) => {
                  const next = e.target.value as DialTheme;
                  if (DIAL_THEMES.includes(next)) {
                    playSound("detent", (DIAL_THEMES.indexOf(next) + 1) / DIAL_THEMES.length);
                    setTheme(next);
                  }
                }}
                className="dial-focus-ring h-9 max-w-[70px] cursor-pointer rounded-[var(--dial-radius-sm)] border border-[var(--dial-border-strong)] bg-[var(--dial-surface-elevated)] px-1.5 font-[family-name:var(--dial-font-mono)] text-xs font-semibold text-[var(--dial-fg)] sm:max-w-[116px] sm:px-2"
              >
                {DIAL_THEMES.map((era) => (
                  <option key={era} value={era}>
                    {DIAL_THEME_META[era].name}
                  </option>
                ))}
              </select>

              <button
                type="button"
                onClick={() => {
                  playSound(mode === "light" ? "toggle-on" : "toggle-off");
                  toggleMode();
                }}
                aria-label={`Switch to ${mode === "light" ? "dark" : "light"} mode`}
                className="dial-hit-44 dial-focus-ring inline-flex h-9 w-8 shrink-0 cursor-pointer items-center justify-center rounded-[var(--dial-radius-sm)] border border-[var(--dial-border-strong)] bg-[var(--dial-surface-elevated)] text-[var(--dial-fg)] sm:w-9"
              >
                {mode === "light" ? <SunIcon size={14} /> : <MoonIcon size={14} />}
              </button>
            </div>

            {/* EN / VI Switcher */}
            <button
              type="button"
              onClick={() => {
                playSound("detent", lang === "en" ? 0.8 : 0.3);
                setLang(lang === "en" ? "vi" : "en");
              }}
              aria-label="Switch language EN / VI"
              className="dial-hit-44 dial-focus-ring inline-flex h-9 shrink-0 cursor-pointer items-center gap-1 rounded-[var(--dial-radius-sm)] border border-[var(--dial-border-strong)] bg-[var(--dial-surface-elevated)] px-2 font-[family-name:var(--dial-font-mono)] text-xs font-bold text-[var(--dial-fg)] lg:h-8"
            >
              <GlobeIcon size={13} className="hidden sm:inline-block" />
              <span>{lang === "en" ? "VI" : "EN"}</span>
            </button>

            {/* Labeled Compact Navigation Menu Button (< xl) */}
            <button
              ref={menuBtnRef}
              type="button"
              aria-expanded={mobileMenuOpen}
              aria-controls="mobile-nav-drawer"
              aria-label={
                mobileMenuOpen
                  ? lang === "vi"
                    ? "Đóng danh mục điều hướng"
                    : "Close navigation menu"
                  : lang === "vi"
                    ? "Mở danh mục điều hướng"
                    : "Open navigation menu"
              }
              onClick={() => {
                playSound("click");
                setMobileMenuOpen((open) => !open);
              }}
              className={`dial-hit-44 dial-focus-ring inline-flex h-9 shrink-0 cursor-pointer items-center gap-1 rounded-[var(--dial-radius-sm)] border px-2 text-xs font-semibold transition-colors xl:hidden ${
                mobileMenuOpen
                  ? "border-[var(--dial-accent)] bg-[var(--dial-accent)] text-[var(--dial-accent-fg)]"
                  : "border-[var(--dial-border-strong)] bg-[var(--dial-surface-elevated)] text-[var(--dial-fg)]"
              }`}
            >
              {mobileMenuOpen ? <CloseIcon size={14} /> : <MenuIcon size={14} />}
              <span>
                {mobileMenuOpen
                  ? lang === "vi"
                    ? "Đóng"
                    : "Close"
                  : lang === "vi"
                    ? "Mục"
                    : "Menu"}
              </span>
            </button>
          </div>
        </div>

        {/* Accessible Collapsible Navigation Drawer (< xl) — Zero Mid-Word Clipping */}
        {mobileMenuOpen && (
          <nav
            id="mobile-nav-drawer"
            aria-label="Primary sections mobile"
            className="border-t border-[var(--dial-border)] bg-[var(--dial-surface)] px-3 py-3 sm:px-6 xl:hidden"
          >
            <div className="mx-auto flex max-w-7xl flex-col gap-3">
              <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-4">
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
                      className={`dial-focus-ring flex min-h-[40px] cursor-pointer items-center justify-between rounded-[var(--dial-radius-sm)] border px-3 py-2 text-xs font-semibold transition-colors ${
                        isCurrent
                          ? "border-[var(--dial-accent)] bg-[var(--dial-accent)] text-[var(--dial-accent-fg)]"
                          : "border-[var(--dial-border)] bg-[var(--dial-surface-elevated)] text-[var(--dial-fg)] hover:border-[var(--dial-accent)]"
                      }`}
                    >
                      <span className="truncate">{item.label}</span>
                    </a>
                  );
                })}
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[var(--dial-border)]/75 pt-2.5 lg:hidden">
                <span className="font-[family-name:var(--dial-font-mono)] text-xs text-[var(--dial-muted)]">
                  {meta.name} · {meta.modelCode}
                </span>
                <button
                  type="button"
                  onClick={() => {
                    const next = !sound;
                    setSound(next);
                    if (next) playSound("click");
                  }}
                  aria-pressed={sound}
                  className={`dial-focus-ring inline-flex min-h-[36px] cursor-pointer items-center gap-1.5 rounded-[var(--dial-radius-sm)] border px-3 font-[family-name:var(--dial-font-mono)] text-xs font-semibold ${
                    sound
                      ? "border-[var(--dial-accent)] bg-[var(--dial-surface-elevated)] text-[var(--dial-accent)]"
                      : "border-[var(--dial-border)] bg-[var(--dial-recessed)] text-[var(--dial-muted)]"
                  }`}
                >
                  {sound ? <VolumeIcon size={14} /> : <MuteIcon size={14} />}
                  <span>
                    {sound
                      ? lang === "vi"
                        ? "Âm bấm nút: BẬT"
                        : "UI Click SFX: ON"
                      : lang === "vi"
                        ? "Âm bấm nút: TẮT"
                        : "UI Click SFX: OFF"}
                  </span>
                </button>
              </div>
            </div>
          </nav>
        )}
      </header>

      {/* Main Content */}
      <main className="mx-auto flex w-full max-w-7xl flex-1 flex-col gap-12 px-3 py-4 sm:gap-16 sm:px-6 sm:py-10">
        {route.page === "home" && (
          <>
            <HeroStage
              copy={copy.hero}
              lang={lang}
              onExploreStudios={() => navigate("/studios")}
              onExploreComponents={() => navigate("/components")}
            />
            <FiveErasShowcase copy={copy.eras} lang={lang} />

            {/* Micro-Components Hardware Bench */}
            <MicroBenchSection lang={lang} onNavigate={navigate} />

            {/* Spotlight: FieldRecorder Block */}
            <section className="grid items-center gap-6 lg:grid-cols-12">
              <div className="flex flex-col gap-3 lg:col-span-5">
                <span className="dial-etched">
                  {lang === "vi" ? "KHỐI NỔI BẬT · MÁY GHI ÂM BĂNG QUAY" : "SPOTLIGHT BLOCK · TAPE MEMO DECK"}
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
                    {lang === "vi" ? "Tài liệu FieldRecorder" : "FieldRecorder Docs"}
                  </Button>
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={() => navigate("/blocks")}
                  >
                    {lang === "vi"
                      ? `Xem toàn bộ ${INVENTORY_STATS.blocksCount} Khối`
                      : `Browse ${INVENTORY_STATS.blocksCount} Blocks`}
                  </Button>
                </div>
              </div>
              <div className="lg:col-span-7">
                <FieldRecorder />
              </div>
            </section>

            <StudiosSection copy={copy.studios} lang={lang} />

            {/* Dedicated Developer Install & Honest Inventory Band (moved down from hero) */}
            <section
              aria-label={lang === "vi" ? "Cài đặt cho lập trình viên" : "Developer installation"}
              className="grid gap-6 border-t border-[var(--dial-border)] pt-10 lg:grid-cols-12"
            >
              <div className="flex flex-col gap-2 lg:col-span-5">
                <span className="dial-etched">
                  {lang === "vi" ? "CÀI ĐẶT & HỆ REGISTRY" : "DEVELOPER INSTALL & REGISTRY"}
                </span>
                <h2 className="font-[family-name:var(--dial-font-display)] text-xl font-bold tracking-tight text-[var(--dial-fg)] sm:text-2xl">
                  {lang === "vi"
                    ? "Cài từng module trực tiếp qua shadcn hoặc CLI."
                    : "Add any module directly via shadcn Registry or CLI."}
                </h2>
                <p className="text-sm text-[var(--dial-muted)] leading-relaxed">
                  {copy.hero.installHint}
                </p>
                <div className="flex flex-wrap items-center gap-2 pt-1">
                  <Button size="sm" variant="primary" onClick={() => navigate("/components")}>
                    {lang === "vi" ? "Mở Danh mục Module" : "Open Module Catalog"}
                  </Button>
                  <Button size="sm" variant="secondary" onClick={() => navigate("/skills")}>
                    {lang === "vi" ? "CLI, MCP & Skills" : "CLI, MCP & Skills"}
                  </Button>
                </div>
              </div>

              <div className="flex flex-col justify-between gap-4 lg:col-span-7">
                <CopyField
                  screen
                  label="$"
                  value="npx shadcn@latest add https://trungtien-org.github.io/dial-ui/r/rotary-knob.json"
                />
                <dl className="grid grid-cols-2 gap-4 border-t border-[var(--dial-border)]/70 pt-4 text-xs sm:grid-cols-4">
                  <div className="flex flex-col gap-0.5">
                    <dt className="text-[var(--dial-muted)]">
                      {lang === "vi" ? "Tổng Registry" : "Registry Items"}
                    </dt>
                    <dd className="dial-tabular font-[family-name:var(--dial-font-mono)] text-sm font-bold text-[var(--dial-fg)]">
                      {INVENTORY_STATS.totalRegistryItems}
                    </dd>
                  </div>
                  <div className="flex flex-col gap-0.5">
                    <dt className="text-[var(--dial-muted)]">
                      {lang === "vi" ? "Nền tảng / UI" : "Foundation / UI"}
                    </dt>
                    <dd className="dial-tabular font-[family-name:var(--dial-font-mono)] text-sm font-bold text-[var(--dial-fg)]">
                      {INVENTORY_STATS.foundationCount} · {INVENTORY_STATS.uiComponentsCount}
                    </dd>
                  </div>
                  <div className="flex flex-col gap-0.5">
                    <dt className="text-[var(--dial-muted)]">
                      {lang === "vi" ? "Khối / Biểu tượng" : "Blocks / Icons"}
                    </dt>
                    <dd className="dial-tabular font-[family-name:var(--dial-font-mono)] text-sm font-bold text-[var(--dial-fg)]">
                      {INVENTORY_STATS.blocksCount} · {INVENTORY_STATS.iconsCount} SVG
                    </dd>
                  </div>
                  <div className="flex flex-col gap-0.5">
                    <dt className="text-[var(--dial-muted)]">
                      {lang === "vi" ? "Kỷ nguyên / Chế độ" : "Eras / Modes"}
                    </dt>
                    <dd className="dial-tabular font-[family-name:var(--dial-font-mono)] text-sm font-bold text-[var(--dial-fg)]">
                      5 × Light/Dark
                    </dd>
                  </div>
                </dl>
                <p className="text-xs text-[var(--dial-muted)] leading-relaxed">
                  {copy.hero.inventoryNote}
                </p>
              </div>
            </section>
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
            <StudiosSection copy={copy.studios} lang={lang} asPageHeading />
            <section className="flex flex-col gap-4">
              <span className="dial-etched">
                {lang === "vi" ? "TRẠM GHI ÂM DI ĐỘNG · FIELD RECORDER" : "PORTABLE TAPE BENCH · FIELD RECORDER"}
              </span>
              <FieldRecorder />
            </section>
          </>
        )}

        {route.page === "templates" && (
          <TemplatesSection copy={copy.templates} lang={lang} asPageHeading />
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

      {/* Clean Hardware Footer */}
      <footer className="border-t border-[var(--dial-border)] bg-[var(--dial-surface)]">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-4 py-6 text-xs text-[var(--dial-muted)] sm:px-6">
          <div className="flex flex-col gap-1">
            <span className="font-[family-name:var(--dial-font-mono)] text-xs font-bold tracking-[0.08em] text-[var(--dial-fg)] uppercase">
              DIAL-UI · {meta.name} ({meta.modelCode}) · {INVENTORY_STATS.totalRegistryItems}{" "}
              {lang === "vi" ? "mục registry" : "registry items"}
            </span>
            <p className="max-w-xl leading-relaxed">{copy.footer.note}</p>
          </div>
          <div className="flex flex-wrap items-center gap-4 font-[family-name:var(--dial-font-mono)] text-xs font-semibold">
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
