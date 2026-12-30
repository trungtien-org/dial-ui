import * as React from "react";
import {
  Badge,
  Button,
  CodeBlock,
  EmptyState,
  Input,
  useDialToast,
} from "dial-ui";
import {
  CheckIcon,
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
import type { CopyDict, Lang } from "../i18n";

export type FilterTab = "all" | CatalogCategory | "icons";

const REGISTRY_BASE = "https://trungtien-org.github.io/dial-ui/r";
const FOUNDATION_SLUGS = new Set(["dial-provider", "dial-icons"]);

function readInitialFilter(defaultFilter?: FilterTab): { cat: FilterTab; q: string } {
  if (typeof window === "undefined") return { cat: defaultFilter ?? "all", q: "" };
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
  };
}

function ShowcaseCard({
  item,
  lang,
  onOpenDocs,
}: {
  item: ShowcaseEntry;
  lang: Lang;
  onOpenDocs: (slug: string) => void;
}) {
  const { notify } = useDialToast();
  const [showCode, setShowCode] = React.useState(false);
  const [copiedCli, setCopiedCli] = React.useState(false);

  const installCmd = `npx shadcn@latest add ${REGISTRY_BASE}/${item.slug}.json`;
  const kindLabel = FOUNDATION_SLUGS.has(item.slug)
    ? lang === "vi"
      ? "Nền tảng"
      : "Foundation"
    : item.type === "block"
      ? lang === "vi"
        ? "Khối"
        : "Block"
      : "UI";

  const copyCli = () => {
    void navigator.clipboard?.writeText(installCmd).catch(() => {});
    setCopiedCli(true);
    notify({
      title: lang === "vi" ? "Đã sao chép lệnh shadcn" : "Copied shadcn command",
      description: installCmd,
      tone: "info",
    });
    window.setTimeout(() => setCopiedCli(false), 1400);
  };

  return (
    <article
      className={`flex min-w-0 flex-col justify-between gap-4 overflow-hidden rounded-[var(--dial-radius)] border border-[var(--dial-border)] bg-[var(--dial-surface)] p-4 sm:p-5 ${
        item.wide ? "lg:col-span-2" : ""
      }`}
    >
      {/* Calm, Scannable Card Header */}
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="font-[family-name:var(--dial-font-display)] text-base font-bold text-[var(--dial-fg)]">
              <button
                type="button"
                onClick={() => onOpenDocs(item.slug)}
                className="dial-focus-ring cursor-pointer text-left hover:text-[var(--dial-accent)]"
              >
                {item.title}
              </button>
            </h3>
            <Badge variant={item.type === "block" ? "accent" : "outline"}>{kindLabel}</Badge>
          </div>
          <p className="mt-1 text-xs text-[var(--dial-muted)] leading-relaxed">
            {lang === "vi" ? item.descVi : item.descEn}
          </p>
        </div>

        <button
          type="button"
          onClick={() => onOpenDocs(item.slug)}
          className="dial-focus-ring inline-flex shrink-0 cursor-pointer items-center gap-1 rounded-[var(--dial-radius-sm)] border border-[var(--dial-border)] bg-[var(--dial-surface-elevated)] px-2.5 py-1 text-xs font-semibold text-[var(--dial-fg)] hover:border-[var(--dial-accent)] hover:text-[var(--dial-accent)]"
        >
          <span>{lang === "vi" ? "Tài liệu" : "Docs"}</span>
          <ExternalLinkIcon size={12} />
        </button>
      </div>

      {/* Live Interactive Preview Stage */}
      <div className="min-w-0 flex-1 rounded-[var(--dial-inner-radius)] bg-[var(--dial-bg)]/55 p-3 sm:p-4">
        {item.render(lang)}
      </div>

      {/* Collapsible JSX Code */}
      <div className="dial-fold" data-open={showCode ? "true" : "false"} aria-hidden={!showCode}>
        <div>
          <CodeBlock filename={`${item.slug}.tsx`} code={item.jsx} />
        </div>
      </div>

      {/* Clean Card Action Footer */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[var(--dial-border)]/75 pt-2.5">
        <button
          type="button"
          onClick={copyCli}
          className="dial-focus-ring inline-flex max-w-full cursor-pointer items-center gap-1.5 truncate rounded-[var(--dial-radius-sm)] bg-[var(--dial-recessed)] px-2.5 py-1 font-[family-name:var(--dial-font-mono)] text-xs text-[var(--dial-fg)] hover:text-[var(--dial-accent)]"
        >
          {copiedCli ? (
            <CheckIcon size={12} className="shrink-0 text-[var(--dial-success)]" />
          ) : (
            <TerminalIcon size={12} className="shrink-0 text-[var(--dial-accent)]" />
          )}
          <span className="truncate">
            {copiedCli
              ? lang === "vi"
                ? "Đã chép lệnh cài"
                : "Copied install cmd"
              : `add ${item.slug}`}
          </span>
        </button>

        <button
          type="button"
          onClick={() => setShowCode((v) => !v)}
          className="dial-focus-ring inline-flex shrink-0 cursor-pointer items-center gap-1 rounded-[var(--dial-radius-sm)] border border-[var(--dial-border)] bg-[var(--dial-surface-elevated)] px-2.5 py-1 text-xs font-semibold text-[var(--dial-fg)] hover:border-[var(--dial-accent)]"
        >
          <CodeIcon size={12} />
          {showCode
            ? lang === "vi"
              ? "Ẩn mã"
              : "Hide code"
            : lang === "vi"
              ? "Xem JSX"
              : "Code"}
        </button>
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
  const { notify } = useDialToast();
  const initial = React.useMemo(() => readInitialFilter(initialFilter), [initialFilter]);
  const [filter, setFilter] = React.useState<FilterTab>(initial.cat);
  const [query, setQuery] = React.useState(initial.q);
  const [iconQuery, setIconQuery] = React.useState("");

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

  return (
    <section className="flex flex-col gap-6">
      {/* Header + Truthful Inventory Explanation */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="flex flex-col gap-2">
          <p className="font-[family-name:var(--dial-font-mono)] text-xs font-semibold text-[var(--dial-accent)]">
            {copy.eyebrow}
          </p>
          <h1 className="dial-display-title font-[family-name:var(--dial-font-display)] text-2xl font-bold tracking-tight text-[var(--dial-fg)] sm:text-3xl">
            {blocksOnly
              ? lang === "vi"
                ? `${INVENTORY_STATS.blocksCount} Khối Phần cứng & Ứng dụng`
                : `${INVENTORY_STATS.blocksCount} Hardware & Application Blocks`
              : copy.title}
          </h1>
          <p className="max-w-3xl text-sm text-[var(--dial-muted)] leading-relaxed">
            {copy.subtitle}
          </p>
        </div>

        {(onOpenStudios || onOpenTemplates) && (
          <div className="flex flex-wrap items-center gap-2">
            {onOpenStudios && (
              <Button size="sm" variant="hardware" onClick={onOpenStudios}>
                <SparkIcon size={13} />
                {lang === "vi"
                  ? `${INVENTORY_STATS.studiosCount} Phòng Lab`
                  : `${INVENTORY_STATS.studiosCount} Live Studios`}
              </Button>
            )}
            {onOpenTemplates && (
              <Button size="sm" variant="secondary" onClick={onOpenTemplates}>
                {lang === "vi"
                  ? `${INVENTORY_STATS.templatesCount} Mẫu App`
                  : `${INVENTORY_STATS.templatesCount} Templates`}
              </Button>
            )}
          </div>
        )}
      </div>

      {/* Transparent Registry Breakdown Strip (Clarifies Foundation + UI + Blocks vs Live Demos) */}
      {!blocksOnly && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-[var(--dial-radius)] border border-[var(--dial-border)] bg-[var(--dial-surface)] px-4 py-3 text-xs text-[var(--dial-muted)]">
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
            <span className="font-semibold text-[var(--dial-fg)]">
              {INVENTORY_STATS.totalRegistryItems}{" "}
              {lang === "vi" ? "mục registry" : "registry items"}:
            </span>
            <span>
              {INVENTORY_STATS.foundationCount}{" "}
              {lang === "vi"
                ? "nền tảng (dial-styles + dial-provider + dial-icons)"
                : "foundation (dial-styles + dial-provider + dial-icons)"}
            </span>
            <span>·</span>
            <span>
              {INVENTORY_STATS.uiComponentsCount}{" "}
              {lang === "vi" ? "Base UI & vi thành phần" : "Base UI & micro-components"}
            </span>
            <span>·</span>
            <span>
              {INVENTORY_STATS.blocksCount}{" "}
              {lang === "vi" ? "khối phần cứng & app" : "hardware & app blocks"}
            </span>
            <span>·</span>
            <span>
              {INVENTORY_STATS.iconsCount} SVG {lang === "vi" ? "biểu tượng" : "icons"}
            </span>
          </div>
          <button
            type="button"
            onClick={() => onOpenDocs("dial-styles")}
            className="dial-focus-ring shrink-0 cursor-pointer font-[family-name:var(--dial-font-mono)] text-xs font-semibold text-[var(--dial-accent)] hover:underline"
          >
            {lang === "vi" ? "Xem gói CSS dial-styles →" : "Inspect dial-styles CSS →"}
          </button>
        </div>
      )}

      {/* Search & Category Filter Bar */}
      <div className="flex flex-col gap-3 rounded-[var(--dial-radius)] border border-[var(--dial-border)] bg-[var(--dial-surface)] p-3.5">
        {filter !== "icons" && (
          <div className="flex flex-wrap items-center justify-between gap-2.5">
            <div className="w-full max-w-xl">
              <Input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={copy.searchPlaceholder}
                prefixLabel={copy.searchPrefix}
                unit={`${filteredItems.length}/${basePool.length}`}
              />
            </div>
            {hasActiveFilters && (
              <Button size="sm" variant="secondary" onClick={resetAllFilters}>
                {copy.resetAll}
              </Button>
            )}
          </div>
        )}

        <div className="flex flex-wrap items-center gap-1.5">
          {allTabs.map((t) => {
            const active = filter === t.id;
            return (
              <button
                key={t.id}
                type="button"
                aria-pressed={active}
                onClick={() => setFilter(t.id)}
                className={`dial-focus-ring inline-flex cursor-pointer items-center gap-1.5 rounded-[var(--dial-radius-sm)] border px-2.5 py-1 text-xs font-semibold transition-colors ${
                  active
                    ? "border-[var(--dial-accent)] bg-[var(--dial-accent)] text-[var(--dial-accent-fg)]"
                    : "border-[var(--dial-border)] bg-[var(--dial-recessed)]/75 text-[var(--dial-fg)] hover:border-[var(--dial-border-strong)]"
                }`}
              >
                <span>{t.label}</span>
                <span className="dial-tabular rounded bg-black/15 px-1.5 py-0.5 font-[family-name:var(--dial-font-mono)] text-[11px]">
                  {t.count}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Main Content: Icons Tab vs Ranked Live Component/Block Grid */}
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
                    void navigator.clipboard?.writeText(`<${name} size={18} />`).catch(() => {});
                    notify({
                      title: lang === "vi" ? "Đã sao chép JSX icon" : "Copied icon JSX",
                      description: `<${name} size={18} />`,
                      tone: "info",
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
        <div className="grid gap-5 lg:grid-cols-2">
          {filteredItems.map((item) => (
            <ShowcaseCard
              key={item.slug}
              item={item}
              lang={lang}
              onOpenDocs={onOpenDocs}
            />
          ))}
        </div>
      )}
    </section>
  );
}
