import * as React from "react";
import {
  Badge,
  Button,
  CodeBlock,
  DIAL_THEMES,
  DIAL_THEME_META,
  DialProvider,
  EmptyState,
  Input,
  useDial,
  useDialToast,
  type DialMode,
  type DialTheme,
} from "dial-ui";
import {
  CheckIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  CodeIcon,
  DIAL_ICONS,
  DIAL_ICON_NAMES,
  ExternalLinkIcon,
  SearchIcon,
  SparkIcon,
  TerminalIcon,
} from "dial-ui/icons";
import { ALL_SHOWCASE_ITEMS, type CatalogCategory, type ShowcaseEntry } from "../catalog";
import { searchCatalogEntries } from "../catalog/search";
import { INVENTORY_STATS } from "../catalog/stats";
import { copyTextToClipboard } from "../lib/clipboard";
import type { CopyDict, Lang } from "../i18n";

export type FilterTab = "all" | CatalogCategory | "icons";

const REGISTRY_BASE = "https://trungtien-org.github.io/dial-ui/r";
const FOUNDATION_SLUGS = new Set(["dial-provider", "dial-icons"]);
const FEATURED_SLUGS = [
  "rotary-knob",
  "detent-fader",
  "xy-pad",
  "oscilloscope-canvas",
  "field-recorder",
  "button",
];

function readInitialFilter(defaultFilter?: FilterTab): {
  cat: FilterTab;
  q: string;
  item: string;
} {
  if (typeof window === "undefined") {
    return { cat: defaultFilter ?? "all", q: "", item: "" };
  }
  const params = new URLSearchParams(window.location.search);
  const rawCat = params.get("cat") as FilterTab | null;
  const valid: FilterTab[] = [
    "all",
    "base-form",
    "overlay-nav",
    "hardware",
    "data-ops",
    "ai-dev",
    "workspace-saas",
    "icons",
  ];
  return {
    cat: rawCat && valid.includes(rawCat) ? rawCat : (defaultFilter ?? "all"),
    q: params.get("q") ?? "",
    item: params.get("item") ?? "",
  };
}

function kindLabelFor(item: ShowcaseEntry, lang: Lang): string {
  if (FOUNDATION_SLUGS.has(item.slug)) {
    return lang === "vi" ? "Nền tảng" : "Core";
  }
  return item.type === "block" ? (lang === "vi" ? "Khối" : "Block") : "UI";
}

function CompactPreviewRow({
  item,
  lang,
  onAudition,
  onOpenDocs,
}: {
  item: ShowcaseEntry;
  lang: Lang;
  onAudition: (slug: string) => void;
  onOpenDocs: (slug: string) => void;
}) {
  return (
    <article className="flex min-w-0 flex-col justify-between gap-3 rounded-[var(--dial-radius)] border border-[var(--dial-border)] bg-[var(--dial-surface)] p-4">
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="font-[family-name:var(--dial-font-display)] text-sm font-bold text-[var(--dial-fg)]">
              <button
                type="button"
                onClick={() => onOpenDocs(item.slug)}
                className="dial-focus-ring cursor-pointer text-left hover:text-[var(--dial-accent)]"
              >
                {item.title}
              </button>
            </h3>
            <span className="font-[family-name:var(--dial-font-mono)] text-[11px] text-[var(--dial-muted)]">
              {kindLabelFor(item, lang)}
            </span>
          </div>
          <p className="mt-1 line-clamp-2 text-xs text-[var(--dial-muted)] leading-relaxed">
            {lang === "vi" ? item.descVi : item.descEn}
          </p>
        </div>

        <div className="flex shrink-0 items-center gap-1.5">
          <button
            type="button"
            onClick={() => onAudition(item.slug)}
            className="dial-focus-ring cursor-pointer rounded-[var(--dial-radius-sm)] border border-[var(--dial-border)] bg-[var(--dial-recessed)]/70 px-2 py-1 text-xs font-semibold text-[var(--dial-fg)] hover:border-[var(--dial-accent)]"
          >
            {lang === "vi" ? "Thử" : "Audition"}
          </button>
          <button
            type="button"
            onClick={() => onOpenDocs(item.slug)}
            className="dial-focus-ring inline-flex cursor-pointer items-center gap-1 rounded-[var(--dial-radius-sm)] border border-[var(--dial-border)] bg-[var(--dial-surface-elevated)] px-2 py-1 text-xs font-semibold text-[var(--dial-fg)] hover:border-[var(--dial-accent)]"
          >
            {lang === "vi" ? "Docs" : "Docs"}
            <ExternalLinkIcon size={11} />
          </button>
        </div>
      </div>

      <div className="min-w-0 flex-1 rounded-[var(--dial-inner-radius)] bg-[var(--dial-bg)]/60 p-3">
        {item.render(lang)}
      </div>
    </article>
  );
}

export function ComponentsGallery({
  copy,
  lang,
  initialFilter,
  blocksOnly = false,
  onOpenDocs,
  onOpenStudios,
  onOpenTemplates,
}: {
  copy: CopyDict["components"];
  lang: Lang;
  initialFilter?: FilterTab;
  blocksOnly?: boolean;
  onOpenDocs: (slug: string) => void;
  onOpenStudios?: () => void;
  onOpenTemplates?: () => void;
}) {
  const { mode, playSound } = useDial();
  const { notify } = useDialToast();
  const initial = React.useMemo(() => readInitialFilter(initialFilter), [initialFilter]);

  const [filter, setFilter] = React.useState<FilterTab>(initial.cat);
  const [query, setQuery] = React.useState(initial.q);
  const [iconQuery, setIconQuery] = React.useState("");
  const [viewMode, setViewMode] = React.useState<"audition" | "grid">("audition");

  // Audition Bay local era/mode override, reset key & code toggle
  const [auditionTheme, setAuditionTheme] = React.useState<DialTheme | null>(null);
  const [auditionMode, setAuditionMode] = React.useState<DialMode | null>(null);
  const [auditionKey, setAuditionKey] = React.useState(0);
  const [showCode, setShowCode] = React.useState(false);
  const [cliCopyState, setCliCopyState] = React.useState<"idle" | "copied" | "error">("idle");
  const cliTimerRef = React.useRef<number | null>(null);
  const cliReqRef = React.useRef(0);

  React.useEffect(() => {
    return () => {
      if (cliTimerRef.current !== null) window.clearTimeout(cliTimerRef.current);
    };
  }, []);

  React.useEffect(() => {
    if (initialFilter) setFilter(initialFilter);
  }, [initialFilter]);

  const basePool = React.useMemo(
    () => (blocksOnly ? ALL_SHOWCASE_ITEMS.filter((i) => i.type === "block") : ALL_SHOWCASE_ITEMS),
    [blocksOnly],
  );

  const counts = React.useMemo(() => {
    const map: Record<CatalogCategory, number> = {
      "base-form": 0,
      "overlay-nav": 0,
      hardware: 0,
      "data-ops": 0,
      "ai-dev": 0,
      "workspace-saas": 0,
    };
    for (const item of basePool) {
      map[item.category] += 1;
    }
    return map;
  }, [basePool]);

  const filteredItems = React.useMemo(() => {
    const byCategory =
      filter === "all" || filter === "icons"
        ? basePool
        : basePool.filter((item) => item.category === filter);
    return searchCatalogEntries(byCategory, query);
  }, [basePool, filter, query]);

  const defaultSlug = React.useMemo(() => {
    if (initial.item && basePool.some((i) => i.slug === initial.item)) return initial.item;
    if (basePool.some((i) => i.slug === "rotary-knob")) return "rotary-knob";
    return basePool[0]?.slug ?? "";
  }, [basePool, initial.item]);

  const [selectedSlug, setSelectedSlug] = React.useState<string>(defaultSlug);

  // When query or category changes, ensure the mounted audition module matches the top ranked result
  React.useEffect(() => {
    if (filteredItems.length === 0) return;
    if (query.trim().length > 0) {
      setSelectedSlug(filteredItems[0].slug);
    } else if (!filteredItems.some((item) => item.slug === selectedSlug)) {
      setSelectedSlug(filteredItems[0].slug);
    }
  }, [filteredItems, query, selectedSlug]);

  const selectedIndex = React.useMemo(
    () => filteredItems.findIndex((i) => i.slug === selectedSlug),
    [filteredItems, selectedSlug],
  );
  const mountedItem =
    selectedIndex >= 0 ? filteredItems[selectedIndex] : (filteredItems[0] ?? null);

  const filteredIcons = React.useMemo(() => {
    const q = iconQuery.trim().toLowerCase();
    if (!q) return DIAL_ICON_NAMES;
    return DIAL_ICON_NAMES.filter((name) => name.toLowerCase().includes(q));
  }, [iconQuery]);

  const hasActiveFilters = query.trim().length > 0 || filter !== "all";

  const resetAllFilters = () => {
    setQuery("");
    setFilter("all");
  };

  const selectModule = (slug: string) => {
    playSound("detent", 0.5);
    setSelectedSlug(slug);
    setCliCopyState("idle");
  };

  const stepModule = (delta: number) => {
    if (filteredItems.length === 0) return;
    const base = selectedIndex >= 0 ? selectedIndex : 0;
    const nextIdx = (base + delta + filteredItems.length) % filteredItems.length;
    selectModule(filteredItems[nextIdx].slug);
  };

  const copyInstallFor = async (slug: string) => {
    const cmd = `npx shadcn@latest add ${REGISTRY_BASE}/${slug}.json`;
    const reqId = ++cliReqRef.current;
    if (cliTimerRef.current !== null) {
      window.clearTimeout(cliTimerRef.current);
      cliTimerRef.current = null;
    }
    const ok = await copyTextToClipboard(cmd);
    if (reqId !== cliReqRef.current) return;
    if (ok) {
      setCliCopyState("copied");
      notify({
        title: lang === "vi" ? "Đã sao chép lệnh shadcn" : "Copied shadcn command",
        description: cmd,
        tone: "info",
      });
      cliTimerRef.current = window.setTimeout(() => {
        if (reqId === cliReqRef.current) setCliCopyState("idle");
      }, 1400);
    } else {
      setCliCopyState("error");
      notify({
        title: lang === "vi" ? "Không thể sao chép" : "Clipboard unavailable",
        description:
          lang === "vi"
            ? `Clipboard bị chặn — sao chép thủ công: ${cmd}`
            : `Clipboard blocked — copy manually: ${cmd}`,
        tone: "warning",
      });
    }
  };

  const allTabs: Array<{ id: FilterTab; label: string; count: number }> = [
    { id: "all", label: copy.categories.all, count: basePool.length },
    ...(!blocksOnly
      ? [
          { id: "base-form" as const, label: copy.categories.baseForm, count: counts["base-form"] },
          { id: "overlay-nav" as const, label: copy.categories.overlayNav, count: counts["overlay-nav"] },
        ]
      : []),
    { id: "hardware", label: copy.categories.hardware, count: counts.hardware },
    { id: "data-ops", label: copy.categories.dataOps, count: counts["data-ops"] },
    { id: "ai-dev", label: copy.categories.aiDev, count: counts["ai-dev"] },
    { id: "workspace-saas", label: copy.categories.workspaceSaas, count: counts["workspace-saas"] },
    ...(!blocksOnly
      ? [{ id: "icons" as const, label: copy.categories.icons, count: DIAL_ICON_NAMES.length }]
      : []),
  ];

  const featuredModules = React.useMemo(
    () =>
      FEATURED_SLUGS.map((slug) => basePool.find((i) => i.slug === slug)).filter(
        (v): v is ShowcaseEntry => Boolean(v),
      ),
    [basePool],
  );

  const activeStageMode = auditionMode ?? mode;
  const auditionCodeSnippet = mountedItem
    ? auditionTheme || auditionMode
      ? `<DialProvider${auditionTheme ? ` theme="${auditionTheme}"` : ""}${auditionMode ? ` mode="${auditionMode}"` : ""} target="self">\n${mountedItem.jsx
          .split("\n")
          .map((line) => `  ${line}`)
          .join("\n")}\n</DialProvider>`
      : mountedItem.jsx
    : "";

  return (
    <section className="flex flex-col gap-6">
      {/* Clean Header Strip */}
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[var(--dial-border)] pb-5">
        <div className="flex flex-col gap-1.5">
          <span className="dial-etched">{copy.eyebrow}</span>
          <h1 className="dial-display-title font-[family-name:var(--dial-font-display)] text-2xl font-bold tracking-tight text-[var(--dial-fg)] sm:text-3xl">
            {blocksOnly
              ? lang === "vi"
                ? `${INVENTORY_STATS.blocksCount} Khối Phần cứng & Ứng dụng`
                : `${INVENTORY_STATS.blocksCount} Hardware & App Blocks`
              : copy.title}
          </h1>
          <p className="max-w-2xl text-sm text-[var(--dial-muted)] leading-relaxed">
            {copy.subtitle}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {filter !== "icons" && (
            <div
              role="group"
              aria-label={lang === "vi" ? "Chế độ xem danh mục" : "Catalog view mode"}
              className="inline-flex rounded-[var(--dial-radius-sm)] border border-[var(--dial-border)] bg-[var(--dial-recessed)]/65 p-0.5"
            >
              <button
                type="button"
                aria-pressed={viewMode === "audition"}
                onClick={() => setViewMode("audition")}
                className={`dial-focus-ring cursor-pointer rounded-[var(--dial-recessed-inner-radius)] px-2.5 py-1 text-xs font-semibold transition-colors ${
                  viewMode === "audition"
                    ? "bg-[var(--dial-surface-elevated)] text-[var(--dial-fg)]"
                    : "text-[var(--dial-muted)] hover:text-[var(--dial-fg)]"
                }`}
              >
                {lang === "vi" ? "Ngăn Audition" : "Audition Bay"}
              </button>
              <button
                type="button"
                aria-pressed={viewMode === "grid"}
                onClick={() => setViewMode("grid")}
                className={`dial-focus-ring cursor-pointer rounded-[var(--dial-recessed-inner-radius)] px-2.5 py-1 text-xs font-semibold transition-colors ${
                  viewMode === "grid"
                    ? "bg-[var(--dial-surface-elevated)] text-[var(--dial-fg)]"
                    : "text-[var(--dial-muted)] hover:text-[var(--dial-fg)]"
                }`}
              >
                {lang === "vi" ? "Lưới đầy đủ" : "All Grid"}
              </button>
            </div>
          )}

          {onOpenStudios && (
            <Button size="sm" variant="secondary" onClick={onOpenStudios}>
              <SparkIcon size={13} />
              {lang === "vi" ? "Phòng Lab" : "Studios"}
            </Button>
          )}
          {onOpenTemplates && (
            <Button size="sm" variant="secondary" onClick={onOpenTemplates}>
              {lang === "vi" ? "Mẫu App" : "Templates"}
            </Button>
          )}
        </div>
      </div>

      {/* Category Pills & Inline Honest Inventory Note */}
      <div className="flex flex-col gap-2.5">
        <div className="dial-scrollbar flex flex-nowrap items-center gap-1.5 overflow-x-auto pb-1 sm:flex-wrap sm:overflow-visible sm:pb-0">
          {allTabs.map((t) => {
            const active = filter === t.id;
            return (
              <button
                key={t.id}
                type="button"
                aria-pressed={active}
                onClick={() => setFilter(t.id)}
                className={`dial-focus-ring inline-flex min-h-[34px] shrink-0 cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-[var(--dial-radius-sm)] border px-2.5 py-1 text-xs font-semibold transition-colors ${
                  active
                    ? "border-[var(--dial-accent)] bg-[var(--dial-accent)] text-[var(--dial-accent-fg)]"
                    : "border-[var(--dial-border)] bg-[var(--dial-surface)] text-[var(--dial-fg)] hover:border-[var(--dial-border-strong)]"
                }`}
              >
                <span>{t.label}</span>
                <span className="dial-tabular font-[family-name:var(--dial-font-mono)] text-[11px] opacity-80">
                  {t.count}
                </span>
              </button>
            );
          })}
          {hasActiveFilters && filter !== "icons" && (
            <button
              type="button"
              onClick={resetAllFilters}
              className="dial-focus-ring ml-auto cursor-pointer font-[family-name:var(--dial-font-mono)] text-xs font-semibold text-[var(--dial-accent)] hover:underline"
            >
              {copy.resetAll}
            </button>
          )}
        </div>

        {!blocksOnly && filter !== "icons" && (
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[var(--dial-muted)]">
            <span>
              <strong className="font-semibold text-[var(--dial-fg)]">
                {INVENTORY_STATS.totalRegistryItems}{" "}
                {lang === "vi" ? "mục registry" : "registry items"}
              </strong>{" "}
              = {INVENTORY_STATS.foundationCount}{" "}
              {lang === "vi" ? "nền tảng" : "foundation"} +{" "}
              {INVENTORY_STATS.uiComponentsCount} UI +{" "}
              {INVENTORY_STATS.blocksCount}{" "}
              {lang === "vi" ? "khối" : "blocks"} ·{" "}
              {INVENTORY_STATS.iconsCount} SVG
            </span>
            <button
              type="button"
              onClick={() => onOpenDocs("dial-styles")}
              className="dial-focus-ring cursor-pointer font-[family-name:var(--dial-font-mono)] text-xs font-semibold text-[var(--dial-accent)] hover:underline"
            >
              {lang === "vi" ? "Xem gói CSS dial-styles →" : "Inspect dial-styles CSS →"}
            </button>
          </div>
        )}
      </div>

      {/* ====================================================================
       * VIEW 1: TECHNICAL VECTOR ICONS
       * ==================================================================== */}
      {filter === "icons" ? (
        <div className="flex flex-col gap-4">
          <div className="flex flex-wrap items-center gap-2.5">
            <div className="w-full max-w-md">
              <Input
                value={iconQuery}
                onChange={(e) => setIconQuery(e.target.value)}
                placeholder={copy.searchIcons}
                prefixLabel="SVG"
                unit={`${filteredIcons.length}/${DIAL_ICON_NAMES.length}`}
              />
            </div>
            {iconQuery && (
              <Button size="sm" variant="secondary" onClick={() => setIconQuery("")}>
                {copy.clearFilter}
              </Button>
            )}
          </div>
          <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4 md:grid-cols-6 lg:grid-cols-9">
            {filteredIcons.map((name) => {
              const Icon = DIAL_ICONS[name];
              return (
                <button
                  key={name}
                  type="button"
                  onClick={() => {
                    const snippet = `<${name} size={18} />`;
                    void copyTextToClipboard(snippet).then((ok) => {
                      if (ok) {
                        notify({
                          title: lang === "vi" ? "Đã sao chép JSX icon" : "Copied icon JSX",
                          description: snippet,
                          tone: "info",
                        });
                      } else {
                        notify({
                          title: lang === "vi" ? "Không thể sao chép" : "Clipboard unavailable",
                          description:
                            lang === "vi"
                              ? `Clipboard bị chặn — sao chép thủ công: ${snippet}`
                              : `Clipboard blocked — copy manually: ${snippet}`,
                          tone: "warning",
                        });
                      }
                    });
                  }}
                  className="dial-focus-ring flex cursor-pointer flex-col items-center gap-2 rounded-[var(--dial-radius-sm)] border border-[var(--dial-border)] bg-[var(--dial-surface)] p-3 text-center hover:border-[var(--dial-accent)]"
                >
                  <Icon size={22} className="text-[var(--dial-fg)]" />
                  <span className="w-full truncate font-[family-name:var(--dial-font-mono)] text-[11px] text-[var(--dial-muted)]">
                    {name.replace(/Icon$/, "")}
                  </span>
                </button>
              );
            })}
          </div>
          {filteredIcons.length === 0 && (
            <EmptyState
              code="SVG · 0"
              title={lang === "vi" ? "Không tìm thấy biểu tượng phù hợp" : "No matching icons"}
              description={
                lang === "vi"
                  ? "Thử từ khóa khác như wave, knob, radar hoặc xóa bộ lọc."
                  : "Try another term like wave, knob, or radar, or clear the search."
              }
              action={
                <Button size="sm" variant="secondary" onClick={() => setIconQuery("")}>
                  {copy.resetAll}
                </Button>
              }
            />
          )}
        </div>
      ) : viewMode === "audition" ? (
        /* ====================================================================
         * VIEW 2 (DEFAULT): MODULE SELECTION DRAWER + LIVE AUDITION BAY
         * Avoids a noisy wall of tiny gauges; mounts one selected module at full craft scale.
         * ==================================================================== */
        <div className="flex flex-col gap-6">
          <div className="grid grid-cols-1 items-start gap-5 lg:grid-cols-12">
            {/* LEFT: MODULE SELECTION DRAWER */}
            <aside
              aria-label={lang === "vi" ? "Ngăn chọn module" : "Module selection drawer"}
              className="flex min-w-0 flex-col gap-3 rounded-[var(--dial-radius)] border border-[var(--dial-border)] bg-[var(--dial-surface)] p-3.5 lg:col-span-4"
            >
              <Input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={copy.searchPlaceholder}
                prefixLabel={copy.searchPrefix}
                unit={`${filteredItems.length}/${basePool.length}`}
              />

              {/* Compact Mobile Module Picker (visible < lg for fast switching above the bay) */}
              {filteredItems.length > 0 && mountedItem && (
                <div className="flex items-center gap-2 lg:hidden">
                  <label htmlFor="mobile-module-select" className="sr-only">
                    {lang === "vi" ? "Chọn module để thử" : "Choose module to audition"}
                  </label>
                  <select
                    id="mobile-module-select"
                    value={mountedItem.slug}
                    onChange={(e) => selectModule(e.target.value)}
                    className="dial-focus-ring h-9 min-w-0 flex-1 rounded-[var(--dial-radius-sm)] border border-[var(--dial-border-strong)] bg-[var(--dial-surface-elevated)] px-2.5 text-xs font-semibold text-[var(--dial-fg)]"
                  >
                    {filteredItems.map((item) => (
                      <option key={item.slug} value={item.slug}>
                        {item.title} ({kindLabelFor(item, lang)})
                      </option>
                    ))}
                  </select>
                  <button
                    type="button"
                    onClick={() => stepModule(-1)}
                    aria-label={lang === "vi" ? "Module trước" : "Previous module"}
                    className="dial-focus-ring inline-flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-[var(--dial-radius-sm)] border border-[var(--dial-border-strong)] bg-[var(--dial-surface-elevated)] text-[var(--dial-fg)]"
                  >
                    <ChevronLeftIcon size={15} />
                  </button>
                  <button
                    type="button"
                    onClick={() => stepModule(1)}
                    aria-label={lang === "vi" ? "Module tiếp theo" : "Next module"}
                    className="dial-focus-ring inline-flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-[var(--dial-radius-sm)] border border-[var(--dial-border-strong)] bg-[var(--dial-surface-elevated)] text-[var(--dial-fg)]"
                  >
                    <ChevronRightIcon size={15} />
                  </button>
                </div>
              )}

              {/* Scrollable Studio Rack Drawer Index */}
              {filteredItems.length === 0 ? (
                <div className="rounded-[var(--dial-inner-radius)] bg-[var(--dial-recessed)]/50 p-4 text-center text-xs text-[var(--dial-muted)]">
                  <p className="font-semibold text-[var(--dial-fg)]">{copy.emptyTitle}</p>
                  <p className="mt-1 leading-relaxed">{copy.emptyHint}</p>
                  <Button
                    size="sm"
                    variant="secondary"
                    className="mt-3"
                    onClick={resetAllFilters}
                  >
                    {copy.resetAll}
                  </Button>
                </div>
              ) : (
                <div
                  role="listbox"
                  aria-label={lang === "vi" ? "Danh sách module" : "Available modules"}
                  className="dial-scrollbar hidden max-h-[540px] flex-col gap-1 overflow-y-auto pr-1 lg:flex"
                >
                  {filteredItems.map((item) => {
                    const isSelected = mountedItem?.slug === item.slug;
                    return (
                      <button
                        key={item.slug}
                        type="button"
                        role="option"
                        aria-selected={isSelected}
                        onClick={() => selectModule(item.slug)}
                        className={`dial-focus-ring group flex w-full cursor-pointer items-center justify-between gap-2.5 rounded-[var(--dial-radius-sm)] border px-2.5 py-2 text-left transition-colors ${
                          isSelected
                            ? "border-[var(--dial-accent)] bg-[var(--dial-recessed)] text-[var(--dial-fg)]"
                            : "border-transparent bg-transparent text-[var(--dial-fg)] hover:bg-[var(--dial-recessed)]/50"
                        }`}
                      >
                        <div className="flex min-w-0 items-center gap-2.5">
                          <span
                            aria-hidden="true"
                            className={`h-2 w-2 shrink-0 rounded-full ${
                              isSelected
                                ? "bg-[var(--dial-accent)]"
                                : "bg-[var(--dial-border-strong)]/50 group-hover:bg-[var(--dial-muted)]"
                            }`}
                          />
                          <div className="min-w-0">
                            <div className="truncate font-[family-name:var(--dial-font-display)] text-sm font-semibold">
                              {item.title}
                            </div>
                            <div className="truncate font-[family-name:var(--dial-font-mono)] text-[11px] text-[var(--dial-muted)]">
                              {item.slug}
                            </div>
                          </div>
                        </div>
                        <span className="shrink-0 font-[family-name:var(--dial-font-mono)] text-[10px] font-semibold uppercase text-[var(--dial-muted)]">
                          {kindLabelFor(item, lang)}
                        </span>
                      </button>
                    );
                  })}
                </div>
              )}
            </aside>

            {/* RIGHT: LIVE AUDITION BAY */}
            <div className="min-w-0 lg:col-span-8">
              {!mountedItem ? (
                <EmptyState
                  code="BAY · 0"
                  icon={<SearchIcon size={20} />}
                  title={copy.emptyTitle}
                  description={copy.emptyHint}
                  action={
                    <Button size="sm" variant="primary" onClick={resetAllFilters}>
                      {copy.resetAll}
                    </Button>
                  }
                />
              ) : (
                <div className="flex flex-col overflow-hidden rounded-[var(--dial-radius)] border border-[var(--dial-border-strong)] bg-[var(--dial-surface)]">
                  {/* Audition Bay Header */}
                  <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[var(--dial-border)] bg-[var(--dial-surface-elevated)]/70 px-4 py-3.5 sm:px-5">
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <h2 className="font-[family-name:var(--dial-font-display)] text-lg font-bold text-[var(--dial-fg)] sm:text-xl">
                          {mountedItem.title}
                        </h2>
                        <Badge variant={mountedItem.type === "block" ? "accent" : "outline"}>
                          {kindLabelFor(mountedItem, lang)}
                        </Badge>
                        <code className="rounded bg-[var(--dial-recessed)] px-1.5 py-0.5 font-[family-name:var(--dial-font-mono)] text-[11px] text-[var(--dial-muted)]">
                          {mountedItem.slug}
                        </code>
                      </div>
                      <p className="mt-1 text-xs text-[var(--dial-muted)] leading-relaxed sm:text-sm">
                        {lang === "vi" ? mountedItem.descVi : mountedItem.descEn}
                      </p>
                    </div>

                    <div className="flex shrink-0 items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => stepModule(-1)}
                        aria-label={lang === "vi" ? "Module trước" : "Previous module"}
                        className="dial-focus-ring hidden h-8 w-8 cursor-pointer items-center justify-center rounded-[var(--dial-radius-sm)] border border-[var(--dial-border)] bg-[var(--dial-surface)] text-[var(--dial-fg)] hover:border-[var(--dial-accent)] lg:inline-flex"
                      >
                        <ChevronLeftIcon size={14} />
                      </button>
                      <button
                        type="button"
                        onClick={() => stepModule(1)}
                        aria-label={lang === "vi" ? "Module tiếp theo" : "Next module"}
                        className="dial-focus-ring hidden h-8 w-8 cursor-pointer items-center justify-center rounded-[var(--dial-radius-sm)] border border-[var(--dial-border)] bg-[var(--dial-surface)] text-[var(--dial-fg)] hover:border-[var(--dial-accent)] lg:inline-flex"
                      >
                        <ChevronRightIcon size={14} />
                      </button>
                      <Button
                        size="sm"
                        variant="primary"
                        onClick={() => onOpenDocs(mountedItem.slug)}
                      >
                        <span>{lang === "vi" ? "Tài liệu đầy đủ" : "Full Docs"}</span>
                        <ExternalLinkIcon size={12} />
                      </Button>
                    </div>
                  </div>

                  {/* Inline Era × Mode Audition Controls */}
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--dial-border)]/75 bg-[var(--dial-recessed)]/45 px-4 py-2 sm:px-5">
                    <span className="font-[family-name:var(--dial-font-mono)] text-[11px] font-semibold text-[var(--dial-muted)] uppercase">
                      {lang === "vi" ? "Thử chất liệu" : "Audition finish"}
                    </span>
                    <div className="flex flex-wrap items-center gap-1.5">
                      <div className="inline-flex flex-wrap items-center gap-0.5 rounded-[var(--dial-radius-sm)] border border-[var(--dial-border)] bg-[var(--dial-surface)] p-0.5">
                        <button
                          type="button"
                          onClick={() => setAuditionTheme(null)}
                          className={`dial-focus-ring cursor-pointer rounded-[var(--dial-recessed-inner-radius)] px-2 py-0.5 text-[11px] font-semibold ${
                            auditionTheme === null
                              ? "bg-[var(--dial-accent)] text-[var(--dial-accent-fg)]"
                              : "text-[var(--dial-muted)] hover:text-[var(--dial-fg)]"
                          }`}
                        >
                          {lang === "vi" ? "Theo trang" : "Page"}
                        </button>
                        {DIAL_THEMES.map((era) => (
                          <button
                            key={era}
                            type="button"
                            onClick={() => setAuditionTheme(era)}
                            className={`dial-focus-ring cursor-pointer rounded-[var(--dial-recessed-inner-radius)] px-2 py-0.5 text-[11px] font-semibold ${
                              auditionTheme === era
                                ? "bg-[var(--dial-accent)] text-[var(--dial-accent-fg)]"
                                : "text-[var(--dial-muted)] hover:text-[var(--dial-fg)]"
                            }`}
                          >
                            {DIAL_THEME_META[era].name}
                          </button>
                        ))}
                      </div>
                      <div className="inline-flex items-center gap-0.5 rounded-[var(--dial-radius-sm)] border border-[var(--dial-border)] bg-[var(--dial-surface)] p-0.5">
                        {(["light", "dark"] as const).map((m) => (
                          <button
                            key={m}
                            type="button"
                            aria-pressed={activeStageMode === m}
                            onClick={() => setAuditionMode(m)}
                            className={`dial-focus-ring cursor-pointer rounded-[var(--dial-recessed-inner-radius)] px-2 py-0.5 text-[11px] font-semibold ${
                              activeStageMode === m
                                ? "bg-[var(--dial-accent)] text-[var(--dial-accent-fg)]"
                                : "text-[var(--dial-muted)] hover:text-[var(--dial-fg)]"
                            }`}
                          >
                            {m === "light"
                              ? lang === "vi"
                                ? "Sáng"
                                : "Light"
                              : lang === "vi"
                                ? "Tối"
                                : "Dark"}
                          </button>
                        ))}
                      </div>
                      <button
                        type="button"
                        aria-label={lang === "vi" ? "Đặt lại bàn thử" : "Reset audition preview"}
                        onClick={() => {
                          setAuditionTheme(null);
                          setAuditionMode(null);
                          setAuditionKey((k) => k + 1);
                        }}
                        className="dial-focus-ring cursor-pointer rounded-[var(--dial-radius-sm)] border border-[var(--dial-border)] bg-[var(--dial-surface)] px-2 py-0.5 text-[11px] font-semibold text-[var(--dial-fg)] hover:border-[var(--dial-accent)]"
                      >
                        {lang === "vi" ? "Đặt lại" : "Reset"}
                      </button>
                    </div>
                  </div>

                  {/* Generous Live Audition Stage */}
                  <div className="p-4 sm:p-6">
                    {auditionTheme || auditionMode ? (
                      <DialProvider
                        key={`${mountedItem.slug}-${auditionKey}`}
                        target="self"
                        theme={auditionTheme ?? undefined}
                        mode={activeStageMode}
                        defaultSound={false}
                        className="dial-chassis min-h-[260px] rounded-[var(--dial-inner-radius)] border border-[var(--dial-border)] p-5 sm:p-7"
                      >
                        {mountedItem.render(lang)}
                      </DialProvider>
                    ) : (
                      <div
                        key={`${mountedItem.slug}-${auditionKey}`}
                        className="min-h-[260px] rounded-[var(--dial-inner-radius)] bg-[var(--dial-bg)]/75 p-5 sm:p-7"
                      >
                        {mountedItem.render(lang)}
                      </div>
                    )}
                  </div>

                  {/* Collapsible JSX Code (live-synced to Audition Finish overrides) */}
                  <div
                    className="dial-fold px-4 sm:px-6"
                    data-open={showCode ? "true" : "false"}
                    aria-hidden={!showCode}
                  >
                    <div className="pb-4">
                      <CodeBlock filename={`${mountedItem.slug}.tsx`} code={auditionCodeSnippet} />
                    </div>
                  </div>

                  {/* Bottom Install & Code Action Bar */}
                  <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[var(--dial-border)] bg-[var(--dial-surface-elevated)]/55 px-4 py-3 sm:px-5">
                    <button
                      type="button"
                      onClick={() => void copyInstallFor(mountedItem.slug)}
                      className="dial-focus-ring inline-flex max-w-full cursor-pointer items-center gap-2 truncate rounded-[var(--dial-radius-sm)] border border-[var(--dial-border)] bg-[var(--dial-recessed)]/80 px-3 py-1.5 font-[family-name:var(--dial-font-mono)] text-xs text-[var(--dial-fg)] hover:border-[var(--dial-accent)]"
                    >
                      {cliCopyState === "copied" ? (
                        <CheckIcon size={13} className="shrink-0 text-[var(--dial-success)]" />
                      ) : (
                        <TerminalIcon size={13} className="shrink-0 text-[var(--dial-accent)]" />
                      )}
                      <span className="truncate">
                        {cliCopyState === "copied"
                          ? lang === "vi"
                            ? "Đã sao chép lệnh cài"
                            : "Copied install command"
                          : cliCopyState === "error"
                            ? lang === "vi"
                              ? "Lỗi clipboard — nhấn thử lại"
                              : "Clipboard unavailable — retry"
                            : `npx shadcn@latest add .../r/${mountedItem.slug}.json`}
                      </span>
                    </button>

                    <div className="flex items-center gap-2">
                      <span className="dial-tabular font-[family-name:var(--dial-font-mono)] text-xs text-[var(--dial-muted)]">
                        {selectedIndex >= 0 ? selectedIndex + 1 : 1}/{filteredItems.length}
                      </span>
                      <button
                        type="button"
                        onClick={() => setShowCode((v) => !v)}
                        className="dial-focus-ring inline-flex cursor-pointer items-center gap-1.5 rounded-[var(--dial-radius-sm)] border border-[var(--dial-border)] bg-[var(--dial-surface)] px-2.5 py-1.5 text-xs font-semibold text-[var(--dial-fg)] hover:border-[var(--dial-accent)]"
                      >
                        <CodeIcon size={13} />
                        {showCode
                          ? lang === "vi"
                            ? "Ẩn JSX"
                            : "Hide JSX"
                          : lang === "vi"
                            ? "Xem JSX"
                            : "View JSX"}
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Curated Quick-Patch Strip for Instant One-Click Audition */}
          {featuredModules.length > 0 && !query.trim() && (
            <div className="flex flex-col gap-2.5 border-t border-[var(--dial-border)] pt-5">
              <div className="flex items-center justify-between gap-2">
                <span className="dial-etched">
                  {lang === "vi" ? "TRUY CẬP NHANH · MODULE TIÊU BIỂU" : "QUICK PATCH · SIGNATURE MODULES"}
                </span>
                <button
                  type="button"
                  onClick={() => setViewMode("grid")}
                  className="dial-focus-ring cursor-pointer font-[family-name:var(--dial-font-mono)] text-xs font-semibold text-[var(--dial-accent)] hover:underline"
                >
                  {lang === "vi"
                    ? `Xem lưới tất cả (${filteredItems.length}) →`
                    : `Browse full grid (${filteredItems.length}) →`}
                </button>
              </div>
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-6">
                {featuredModules.map((item) => {
                  const active = mountedItem?.slug === item.slug;
                  return (
                    <button
                      key={item.slug}
                      type="button"
                      onClick={() => selectModule(item.slug)}
                      className={`dial-focus-ring flex cursor-pointer flex-col gap-0.5 rounded-[var(--dial-radius-sm)] border px-3 py-2 text-left transition-colors ${
                        active
                          ? "border-[var(--dial-accent)] bg-[var(--dial-recessed)]"
                          : "border-[var(--dial-border)] bg-[var(--dial-surface)] hover:border-[var(--dial-border-strong)]"
                      }`}
                    >
                      <span className="truncate font-[family-name:var(--dial-font-display)] text-xs font-bold text-[var(--dial-fg)]">
                        {item.title}
                      </span>
                      <span className="truncate font-[family-name:var(--dial-font-mono)] text-[11px] text-[var(--dial-muted)]">
                        {item.slug}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      ) : filteredItems.length === 0 ? (
        <EmptyState
          code="CATALOG · 0"
          icon={<SearchIcon size={20} />}
          title={copy.emptyTitle}
          description={copy.emptyHint}
          action={
            <Button size="sm" variant="primary" onClick={resetAllFilters}>
              {copy.resetAll}
            </Button>
          }
        />
      ) : (
        /* ====================================================================
         * VIEW 3 (OPTIONAL): FULL GRID OVERVIEW WITH SEARCH
         * ==================================================================== */
        <div className="flex flex-col gap-4">
          <div className="w-full max-w-xl">
            <Input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={copy.searchPlaceholder}
              prefixLabel={copy.searchPrefix}
              unit={`${filteredItems.length}/${basePool.length}`}
            />
          </div>
          <div className="grid gap-4 lg:grid-cols-2">
            {filteredItems.map((item) => (
              <CompactPreviewRow
                key={item.slug}
                item={item}
                lang={lang}
                onAudition={(slug) => {
                  selectModule(slug);
                  setViewMode("audition");
                }}
                onOpenDocs={onOpenDocs}
              />
            ))}
          </div>
        </div>
      )}
    </section>
  );
}
