import * as React from "react";
import {
  Badge,
  Button,
  CodeBlock,
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  Input,
  useDialToast,
} from "dial-ui";
import {
  CheckIcon,
  CodeIcon,
  CopyIcon,
  DIAL_ICONS,
  DIAL_ICON_NAMES,
  ExternalLinkIcon,
  SearchIcon,
  SparkIcon,
  TerminalIcon,
} from "dial-ui/icons";
import { ALL_SHOWCASE_ITEMS, type CatalogCategory, type ShowcaseEntry } from "../catalog";
import type { CopyDict, Lang } from "../i18n";

type FilterTab = "all" | CatalogCategory | "icons";

function readInitialFilter(): { cat: FilterTab; q: string } {
  if (typeof window === "undefined") return { cat: "all", q: "" };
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
    cat: rawCat && valid.includes(rawCat) ? rawCat : "all",
    q: params.get("q") ?? "",
  };
}

function ShowcaseCard({
  item,
  lang,
  onInspect,
}: {
  item: ShowcaseEntry;
  lang: Lang;
  onInspect: (entry: ShowcaseEntry) => void;
}) {
  const { notify } = useDialToast();
  const [showCode, setShowCode] = React.useState(false);
  const [copiedCli, setCopiedCli] = React.useState(false);

  const cliCmd = `npx @dial-ui/cli add ${item.slug}`;

  const copyCli = () => {
    void navigator.clipboard?.writeText(cliCmd).catch(() => {});
    setCopiedCli(true);
    notify({
      title: lang === "vi" ? "ĐÃ SAO CHÉP LỆNH CLI" : "CLI COMMAND COPIED",
      description: cliCmd,
      tone: "info",
    });
    window.setTimeout(() => setCopiedCli(false), 1400);
  };

  return (
    <article
      className={`dial-panel flex min-w-0 flex-col justify-between gap-3.5 overflow-hidden p-4 ${
        item.wide ? "lg:col-span-2" : ""
      }`}
    >
      {/* Card Header */}
      <div className="flex flex-wrap items-start justify-between gap-2 border-b border-[var(--dial-border)] pb-2.5">
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="font-[family-name:var(--dial-font-display)] text-base font-bold text-[var(--dial-fg)]">
              {item.title}
            </h3>
            <Badge variant={item.type === "block" ? "accent" : "default"}>
              {item.type === "block" ? "BLOCK" : "UI"}
            </Badge>
            <code className="rounded bg-[var(--dial-recessed)] px-1.5 py-0.5 font-[family-name:var(--dial-font-mono)] text-[10px] text-[var(--dial-muted)]">
              {item.slug}
            </code>
          </div>
          <p className="mt-1 text-xs text-[var(--dial-muted)] leading-relaxed">
            {lang === "vi" ? item.descVi : item.descEn}
          </p>
        </div>

        <button
          type="button"
          onClick={() => onInspect(item)}
          className="dial-tactile dial-focus-ring inline-flex shrink-0 cursor-pointer items-center gap-1 rounded-[var(--dial-radius-sm)] border border-[var(--dial-border-strong)] bg-[var(--dial-surface-elevated)] px-2.5 py-1 font-[family-name:var(--dial-font-mono)] text-[10px] font-bold text-[var(--dial-fg)] hover:border-[var(--dial-accent)]"
        >
          <ExternalLinkIcon size={11} />
          {lang === "vi" ? "SOI" : "INSPECT"}
        </button>
      </div>

      {/* Live Interactive Preview Stage */}
      <div className="min-w-0 flex-1 py-1">{item.render(lang)}</div>

      {/* Collapsible JSX Code */}
      {showCode && <CodeBlock filename={`${item.slug}.tsx`} code={item.jsx} />}

      {/* Card Action Footer */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[var(--dial-border)] pt-2.5">
        <button
          type="button"
          onClick={copyCli}
          className="dial-recessed dial-focus-ring inline-flex max-w-full cursor-pointer items-center gap-1.5 truncate px-2.5 py-1 font-[family-name:var(--dial-font-mono)] text-[10px] font-semibold text-[var(--dial-fg)] hover:border-[var(--dial-accent)]"
        >
          {copiedCli ? (
            <CheckIcon size={11} className="shrink-0 text-[var(--dial-success)]" />
          ) : (
            <TerminalIcon size={11} className="shrink-0 text-[var(--dial-accent)]" />
          )}
          <span className="truncate">{cliCmd}</span>
        </button>

        <button
          type="button"
          onClick={() => setShowCode((v) => !v)}
          className="dial-tactile dial-focus-ring inline-flex shrink-0 cursor-pointer items-center gap-1 rounded-[var(--dial-radius-sm)] border border-[var(--dial-border)] bg-[var(--dial-surface-elevated)] px-2.5 py-1 font-[family-name:var(--dial-font-mono)] text-[10px] font-bold text-[var(--dial-fg)] hover:border-[var(--dial-accent)]"
        >
          <CodeIcon size={11} />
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
  onOpenStudios,
  onOpenTemplates,
}: {
  copy: CopyDict["components"];
  lang: Lang;
  onOpenStudios?: () => void;
  onOpenTemplates?: () => void;
}) {
  const { notify } = useDialToast();
  const initial = React.useMemo(() => readInitialFilter(), []);
  const [filter, setFilter] = React.useState<FilterTab>(initial.cat);
  const [query, setQuery] = React.useState(initial.q);
  const [iconQuery, setIconQuery] = React.useState("");
  const [inspected, setInspected] = React.useState<ShowcaseEntry | null>(null);

  const counts = React.useMemo(() => {
    const map: Record<CatalogCategory, number> = {
      "base-form": 0,
      "overlay-nav": 0,
      hardware: 0,
      "data-ops": 0,
      "ai-dev": 0,
      "workspace-saas": 0,
    };
    for (const item of ALL_SHOWCASE_ITEMS) {
      map[item.category] += 1;
    }
    return map;
  }, []);

  const filteredItems = React.useMemo(() => {
    const q = query.trim().toLowerCase();
    return ALL_SHOWCASE_ITEMS.filter((item) => {
      if (filter !== "all" && filter !== "icons" && item.category !== filter) {
        return false;
      }
      if (!q) return true;
      return `${item.title} ${item.slug} ${item.descEn} ${item.descVi} ${item.category}`
        .toLowerCase()
        .includes(q);
    });
  }, [filter, query]);

  const filteredIcons = React.useMemo(() => {
    const q = iconQuery.trim().toLowerCase();
    if (!q) return DIAL_ICON_NAMES;
    return DIAL_ICON_NAMES.filter((name) => name.toLowerCase().includes(q));
  }, [iconQuery]);

  const tabs: Array<{ id: FilterTab; label: string; count: number }> = [
    { id: "all", label: lang === "vi" ? "Tất cả" : "All", count: ALL_SHOWCASE_ITEMS.length },
    {
      id: "base-form",
      label: lang === "vi" ? "Base UI & Form" : "Base UI & Form",
      count: counts["base-form"],
    },
    {
      id: "overlay-nav",
      label: lang === "vi" ? "Overlay & Điều hướng" : "Overlay & Navigation",
      count: counts["overlay-nav"],
    },
    {
      id: "hardware",
      label: lang === "vi" ? "Hardware Đặc trưng" : "Signature Hardware",
      count: counts.hardware,
    },
    {
      id: "data-ops",
      label: lang === "vi" ? "Dữ liệu & Ops" : "Data & Ops",
      count: counts["data-ops"],
    },
    { id: "ai-dev", label: "AI & Dev", count: counts["ai-dev"] },
    { id: "workspace-saas", label: "Workspace & SaaS", count: counts["workspace-saas"] },
    {
      id: "icons",
      label: lang === "vi" ? "Icon Vector" : "Vector Icons",
      count: DIAL_ICON_NAMES.length,
    },
  ];

  return (
    <section className="flex flex-col gap-6">
      {/* Header + 100% Live Coverage Badge */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="flex flex-col gap-2">
          <div className="flex flex-wrap items-center gap-2">
            <span className="dial-etched">{copy.eyebrow}</span>
            <Badge variant="success" dot>
              {ALL_SHOWCASE_ITEMS.length} / {ALL_SHOWCASE_ITEMS.length}{" "}
              {lang === "vi" ? "COMPONENTS LIVE" : "COMPONENTS LIVE"}
            </Badge>
          </div>
          <h2 className="font-[family-name:var(--dial-font-display)] text-2xl font-bold tracking-tight text-[var(--dial-fg)] sm:text-3xl">
            {copy.title}
          </h2>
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
          {tabs.map((t) => {
            const active = filter === t.id;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setFilter(t.id)}
                className={`dial-tactile dial-focus-ring inline-flex cursor-pointer items-center gap-1.5 rounded-[var(--dial-radius-sm)] border px-2.5 py-1.5 font-[family-name:var(--dial-font-mono)] text-[11px] font-semibold transition ${
                  active
                    ? "border-[var(--dial-accent)] bg-[var(--dial-accent)] text-[var(--dial-accent-fg)] shadow-[var(--dial-shadow)]"
                    : "border-[var(--dial-border)] bg-[var(--dial-recessed)] text-[var(--dial-fg)] hover:border-[var(--dial-border-strong)]"
                }`}
              >
                <span>{t.label}</span>
                <span className="dial-tabular rounded bg-black/15 px-1.5 py-0.2 text-[10px]">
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
                placeholder={
                  lang === "vi"
                    ? "Tìm trong 100 component & block (knob, table, chat, timer, 404)..."
                    : "Search 100 components & blocks (knob, table, chat, timer, 404)..."
                }
                prefixLabel="FIND"
                unit={`${filteredItems.length}/${ALL_SHOWCASE_ITEMS.length}`}
              />
            </div>
            {query && (
              <Button size="sm" variant="ghost" onClick={() => setQuery("")}>
                {lang === "vi" ? "Xóa lọc" : "Clear filter"}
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
                      title: "COPIED ICON JSX",
                      description: `<${name} size={18} />`,
                      tone: "info",
                    });
                  }}
                  className="dial-panel dial-tactile dial-focus-ring flex cursor-pointer flex-col items-center gap-2 p-3 text-center hover:border-[var(--dial-accent)]"
                >
                  <Icon size={22} className="text-[var(--dial-fg)]" />
                  <span className="w-full truncate font-[family-name:var(--dial-font-mono)] text-[10px] text-[var(--dial-muted)]">
                    {name.replace(/Icon$/, "")}
                  </span>
                </button>
              );
            })}
          </div>
          {filteredIcons.length === 0 && (
            <div className="dial-panel flex items-center gap-2 p-6 text-sm text-[var(--dial-muted)]">
              <SearchIcon size={16} />
              <span>
                {lang === "vi" ? "Không tìm thấy icon phù hợp." : "No matching technical icons found."}
              </span>
            </div>
          )}
        </div>
      ) : filteredItems.length === 0 ? (
        <div className="dial-panel flex flex-col items-center gap-2 p-10 text-center">
          <SearchIcon size={20} className="text-[var(--dial-muted)]" />
          <div className="text-sm font-semibold text-[var(--dial-fg)]">
            {lang === "vi" ? "Không tìm thấy thành phần phù hợp" : "No matching components"}
          </div>
          <Button size="sm" variant="secondary" onClick={() => setQuery("")}>
            {lang === "vi" ? "Hiện toàn bộ 100 mục" : "Show all 100 items"}
          </Button>
        </div>
      ) : (
        <div className="grid gap-5 lg:grid-cols-2">
          {filteredItems.map((item) => (
            <ShowcaseCard
              key={item.slug}
              item={item}
              lang={lang}
              onInspect={setInspected}
            />
          ))}
        </div>
      )}

      {/* Full Component Detail Inspector Modal */}
      <Dialog open={Boolean(inspected)} onOpenChange={(o) => !o && setInspected(null)}>
        <DialogContent className="w-[min(95vw,760px)] max-h-[88vh] overflow-y-auto">
          {inspected && (
            <>
              <DialogHeader>
                <div className="flex flex-wrap items-center gap-2">
                  <DialogTitle>{inspected.title}</DialogTitle>
                  <Badge variant={inspected.type === "block" ? "accent" : "default"}>
                    {inspected.type.toUpperCase()}
                  </Badge>
                  <code className="rounded bg-[var(--dial-recessed)] px-1.5 py-0.5 font-mono text-[11px]">
                    {inspected.slug}
                  </code>
                </div>
                <DialogDescription>
                  {lang === "vi" ? inspected.descVi : inspected.descEn}
                </DialogDescription>
              </DialogHeader>

              <div className="flex flex-col gap-4">
                <div className="dial-recessed p-4">{inspected.render(lang)}</div>

                <div className="flex flex-col gap-2">
                  <span className="dial-etched">CLI & REGISTRY INSTALL</span>
                  <CodeBlock
                    language="bash"
                    code={`npx @dial-ui/cli add ${inspected.slug}\n# Or shadcn CLI:\nnpx shadcn@latest add https://trungtien-org.github.io/dial-ui/r/${inspected.slug}.json`}
                  />
                </div>

                <div className="flex flex-col gap-2">
                  <span className="dial-etched">USAGE JSX</span>
                  <CodeBlock filename={`${inspected.slug}.tsx`} code={inspected.jsx} />
                </div>

                <div className="flex justify-end">
                  <Button
                    size="sm"
                    variant="primary"
                    onClick={() => {
                      void navigator.clipboard
                        ?.writeText(`npx @dial-ui/cli add ${inspected.slug}`)
                        .catch(() => {});
                      notify({
                        title: "COPIED CLI COMMAND",
                        description: `npx @dial-ui/cli add ${inspected.slug}`,
                        tone: "success",
                      });
                    }}
                  >
                    <CopyIcon size={13} />
                    {lang === "vi" ? "Sao chép lệnh cài" : "Copy Install Command"}
                  </Button>
                </div>
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>
    </section>
  );
}
