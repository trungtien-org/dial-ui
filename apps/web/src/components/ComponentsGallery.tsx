import * as React from "react";
import {
  Badge,
  Button,
  CodeBlock,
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
import type { CopyDict, Lang } from "../i18n";

export type FilterTab = "all" | CatalogCategory | "icons";

const REGISTRY_BASE = "https://trungtien-org.github.io/dial-ui/r";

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

  const copyCli = () => {
    void navigator.clipboard?.writeText(installCmd).catch(() => {});
    setCopiedCli(true);
    notify({
      title: lang === "vi" ? "ĐÃ SAO CHÉP LỆNH SHADCN" : "SHADCN COMMAND COPIED",
      description: installCmd,
      tone: "info",
    });
    window.setTimeout(() => setCopiedCli(false), 1400);
  };

  return (
    <article
      className={`dial-panel dial-card flex min-w-0 flex-col justify-between gap-3.5 overflow-hidden p-5 ${
        item.wide ? "lg:col-span-2" : ""
      }`}
    >
      {/* Card Header */}
      <div className="flex flex-wrap items-start justify-between gap-2 border-b border-[var(--dial-border)] pb-2.5">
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
            <Badge variant={item.type === "block" ? "accent" : "default"}>
              {item.type === "block" ? "BLOCK" : "UI"}
            </Badge>
            <code className="rounded bg-[var(--dial-recessed)] px-1.5 py-0.5 font-[family-name:var(--dial-font-mono)] text-[11px] text-[var(--dial-muted)]">
              {item.slug}
            </code>
          </div>
          <p className="mt-1 text-xs text-[var(--dial-muted)] leading-relaxed">
            {lang === "vi" ? item.descVi : item.descEn}
          </p>
        </div>

        <button
          type="button"
          onClick={() => onOpenDocs(item.slug)}
          className="dial-btn dial-tactile dial-focus-ring inline-flex shrink-0 cursor-pointer items-center gap-1 border border-[var(--dial-border-strong)] bg-[var(--dial-surface-elevated)] px-2.5 py-1 font-[family-name:var(--dial-font-mono)] text-[11px] font-bold text-[var(--dial-fg)] hover:border-[var(--dial-accent)]"
        >
          <ExternalLinkIcon size={12} />
          {lang === "vi" ? "TÀI LIỆU" : "DOCS"}
        </button>
      </div>

      {/* Live Interactive Preview Stage */}
      <div className="min-w-0 flex-1 py-1">{item.render(lang)}</div>

      {/* Collapsible JSX Code (smooth grid-row fold) */}
      <div className="dial-fold" data-open={showCode ? "true" : "false"} aria-hidden={!showCode}>
        <div>
          <CodeBlock filename={`${item.slug}.tsx`} code={item.jsx} />
        </div>
      </div>

      {/* Card Action Footer */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[var(--dial-border)] pt-2.5">
        <button
          type="button"
          onClick={copyCli}
          className="dial-recessed dial-focus-ring inline-flex max-w-full cursor-pointer items-center gap-1.5 truncate px-2.5 py-1 font-[family-name:var(--dial-font-mono)] text-[11px] font-semibold text-[var(--dial-fg)] hover:border-[var(--dial-accent)]"
        >
          {copiedCli ? (
            <CheckIcon size={12} className="shrink-0 text-[var(--dial-success)]" />
          ) : (
            <TerminalIcon size={12} className="shrink-0 text-[var(--dial-accent)]" />
          )}
          <span className="truncate">shadcn add …/r/{item.slug}.json</span>
        </button>

        <button
          type="button"
          onClick={() => setShowCode((v) => !v)}
          className="dial-btn dial-tactile dial-focus-ring inline-flex shrink-0 cursor-pointer items-center gap-1 border border-[var(--dial-border)] bg-[var(--dial-surface-elevated)] px-2.5 py-1 font-[family-name:var(--dial-font-mono)] text-[11px] font-bold text-[var(--dial-fg)] hover:border-[var(--dial-accent)]"
        >
          <CodeIcon size={12} />
          {showCode
            ? lang === "vi"
              ? "ẨN JSX"
              : "HIDE JSX"
            : lang === "vi"
              ? "XEM JSX"
              : "CODE JSX"}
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
    const q = query.trim().toLowerCase();
    return basePool.filter((item) => {
      if (filter !== "all" && filter !== "icons" && item.category !== filter) {
        return false;
      }
      if (!q) return true;
      return `${item.title} ${item.slug} ${item.descEn} ${item.descVi} ${item.category}`
        .toLowerCase()
        .includes(q);
    });
  }, [basePool, filter, query]);

  const filteredIcons = React.useMemo(() => {
    const q = iconQuery.trim().toLowerCase();
    if (!q) return DIAL_ICON_NAMES;
    return DIAL_ICON_NAMES.filter((name) => name.toLowerCase().includes(q));
  }, [iconQuery]);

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
      {/* Header + 100% Live Coverage Badge */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="flex flex-col gap-2">
          <div className="flex flex-wrap items-center gap-2">
            <span className="dial-etched">{copy.eyebrow}</span>
            <Badge variant="success" dot>
              {basePool.length} / {basePool.length} {copy.liveBadge}
            </Badge>
          </div>
          <h1 className="dial-display-title font-[family-name:var(--dial-font-display)] text-2xl font-bold tracking-tight text-[var(--dial-fg)] sm:text-3xl">
            {blocksOnly
              ? lang === "vi"
                ? "Khối Phần cứng Xúc giác & Ứng dụng Chuyên dụng"
                : "Signature Hardware & Application Blocks"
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
                {lang === "vi" ? "Mở 3 Studios" : "3 Live Studios"}
              </Button>
            )}
            {onOpenTemplates && (
              <Button size="sm" variant="secondary" onClick={onOpenTemplates}>
                {lang === "vi" ? "3 Mẫu Ứng dụng" : "3 Full Templates"}
              </Button>
            )}
          </div>
        )}
      </div>

      {/* Filter Pills + Fast Search Bar */}
      <div className="dial-panel flex flex-col gap-3 p-3.5">
        <div className="flex flex-wrap items-center gap-1.5">
          {allTabs.map((t) => {
            const active = filter === t.id;
            return (
              <button
                key={t.id}
                type="button"
                aria-pressed={active}
                onClick={() => setFilter(t.id)}
                className={`dial-btn dial-focus-ring inline-flex cursor-pointer items-center gap-1.5 border px-2.5 py-1.5 font-[family-name:var(--dial-font-mono)] text-[11px] font-semibold transition-colors ${
                  active
                    ? "border-[var(--dial-accent)] bg-[var(--dial-accent)] text-[var(--dial-accent-fg)] shadow-[var(--dial-shadow)]"
                    : "border-[var(--dial-border)] bg-[var(--dial-recessed)] text-[var(--dial-fg)] hover:border-[var(--dial-border-strong)]"
                }`}
              >
                <span>{t.label}</span>
                <span className="dial-tabular rounded bg-black/15 px-1.5 py-0.5 text-[11px]">
                  {t.count}
                </span>
              </button>
            );
          })}
        </div>

        {filter !== "icons" && (
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="w-full max-w-xl">
              <Input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={copy.searchPlaceholder}
                prefixLabel={copy.searchPrefix}
                unit={`${filteredItems.length}/${basePool.length}`}
              />
            </div>
            {query && (
              <Button size="sm" variant="ghost" onClick={() => setQuery("")}>
                {copy.clearFilter}
              </Button>
            )}
          </div>
        )}
      </div>

      {/* Main Content: Icons Tab vs 100% Live Component/Block Grid */}
      {filter === "icons" ? (
        <div className="flex flex-col gap-4">
          <div className="max-w-md">
            <Input
              value={iconQuery}
              onChange={(e) => setIconQuery(e.target.value)}
              placeholder={copy.searchIcons}
              prefixLabel="SVG"
              unit={`${filteredIcons.length}`}
            />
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
                      title: lang === "vi" ? "ĐÃ SAO CHÉP ICON JSX" : "COPIED ICON JSX",
                      description: `<${name} size={18} />`,
                      tone: "info",
                    });
                  }}
                  className="dial-panel dial-tactile dial-focus-ring flex cursor-pointer flex-col items-center gap-2 p-3 text-center hover:border-[var(--dial-accent)]"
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
            <div role="status" className="dial-panel flex items-center gap-2 p-6 text-sm text-[var(--dial-muted)]">
              <SearchIcon size={16} />
              <span>
                {lang === "vi" ? "Không tìm thấy icon phù hợp." : "No matching technical icons found."}
              </span>
            </div>
          )}
        </div>
      ) : filteredItems.length === 0 ? (
        <div role="status" className="dial-panel flex flex-col items-center gap-2 p-10 text-center">
          <SearchIcon size={20} className="text-[var(--dial-muted)]" />
          <div className="text-sm font-semibold text-[var(--dial-fg)]">{copy.emptyTitle}</div>
          <Button size="sm" variant="secondary" onClick={() => setQuery("")}>
            {copy.showAllBtn}
          </Button>
        </div>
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
