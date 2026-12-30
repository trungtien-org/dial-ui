import * as React from "react";
import {
  Badge,
  Button,
  CodeBlock,
  DIAL_THEMES,
  DIAL_THEME_META,
  DialProvider,
  useDial,
  useDialToast,
  type DialTheme,
} from "dial-ui";
import {
  CheckIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  CopyIcon,
  ExternalLinkIcon,
} from "dial-ui/icons";
import { ALL_SHOWCASE_ITEMS } from "../catalog";
import registryMeta from "../catalog/registry-meta.json";
import type { Lang } from "../i18n";

interface PropRow {
  interfaceName: string;
  name: string;
  optional: boolean;
  type: string;
  description: string;
}

interface RegistryMetaRecord {
  name: string;
  type: string;
  title: string;
  description: string;
  dependencies: string[];
  registryDependencies: string[];
  props: PropRow[];
}

const META_MAP = registryMeta as Record<string, RegistryMetaRecord>;
const REGISTRY_BASE = "https://trungtien-org.github.io/dial-ui/r";

export function ComponentDetailPage({
  slug,
  lang,
  onNavigate,
}: {
  slug: string;
  lang: Lang;
  onNavigate: (path: string) => void;
}) {
  const { mode } = useDial();
  const { notify } = useDialToast();
  const [stageTheme, setStageTheme] = React.useState<DialTheme | null>(null);
  const [copiedShadcn, setCopiedShadcn] = React.useState(false);

  const index = ALL_SHOWCASE_ITEMS.findIndex((item) => item.slug === slug);
  const entry = index >= 0 ? ALL_SHOWCASE_ITEMS[index] : null;
  const meta = META_MAP[slug];

  if (!entry) {
    return null;
  }

  const prevItem = index > 0 ? ALL_SHOWCASE_ITEMS[index - 1] : null;
  const nextItem = index < ALL_SHOWCASE_ITEMS.length - 1 ? ALL_SHOWCASE_ITEMS[index + 1] : null;

  const shadcnCmd = `npx shadcn@latest add ${REGISTRY_BASE}/${entry.slug}.json`;
  const cliCmd = `node packages/cli/dist/index.js add ${entry.slug}`;

  const regDeps = (meta?.registryDependencies ?? []).map((url) => {
    const m = url.match(/\/r\/([^/]+)\.json$/);
    return m ? m[1] : url;
  });

  const copyCommand = (cmd: string) => {
    void navigator.clipboard?.writeText(cmd).catch(() => {});
    setCopiedShadcn(true);
    notify({
      title: lang === "vi" ? "ĐÃ SAO CHÉP LỆNH CÀI" : "INSTALL COMMAND COPIED",
      description: cmd,
      tone: "success",
    });
    window.setTimeout(() => setCopiedShadcn(false), 1400);
  };

  return (
    <article className="flex flex-col gap-8">
      {/* Breadcrumb + Top Meta */}
      <div className="flex flex-col gap-3">
        <nav
          aria-label="Breadcrumb"
          className="flex flex-wrap items-center gap-2 font-[family-name:var(--dial-font-mono)] text-xs text-[var(--dial-muted)]"
        >
          <button
            type="button"
            onClick={() => onNavigate("/")}
            className="dial-focus-ring cursor-pointer hover:text-[var(--dial-accent)]"
          >
            {lang === "vi" ? "Trang chủ" : "Home"}
          </button>
          <span>/</span>
          <button
            type="button"
            onClick={() => onNavigate(entry.type === "block" ? "/blocks" : "/components")}
            className="dial-focus-ring cursor-pointer hover:text-[var(--dial-accent)]"
          >
            {entry.type === "block"
              ? lang === "vi"
                ? "Khối Phần cứng & App"
                : "Blocks"
              : lang === "vi"
                ? "Thành phần"
                : "Components"}
          </button>
          <span>/</span>
          <span className="font-bold text-[var(--dial-fg)]">{entry.slug}</span>
        </nav>

        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="flex flex-col gap-2">
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="dial-display-title font-[family-name:var(--dial-font-display)] text-2xl font-bold tracking-tight text-[var(--dial-fg)] sm:text-4xl">
                {entry.title}
              </h1>
              <Badge variant={entry.type === "block" ? "accent" : "default"}>
                {entry.type.toUpperCase()}
              </Badge>
              <Badge variant="outline">{entry.slug}</Badge>
            </div>
            <p className="max-w-3xl text-sm text-[var(--dial-muted)] leading-relaxed sm:text-base">
              {lang === "vi" ? entry.descVi : entry.descEn}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Button size="sm" variant="primary" onClick={() => copyCommand(shadcnCmd)}>
              {copiedShadcn ? <CheckIcon size={13} /> : <CopyIcon size={13} />}
              {lang === "vi" ? "Chép lệnh shadcn" : "Copy shadcn add"}
            </Button>
            <a
              href={`${REGISTRY_BASE}/${entry.slug}.json`}
              target="_blank"
              rel="noreferrer"
              className="dial-btn dial-tactile dial-focus-ring inline-flex h-8 items-center gap-1.5 border border-[var(--dial-border-strong)] bg-[var(--dial-surface-elevated)] px-3 font-[family-name:var(--dial-font-mono)] text-xs font-semibold text-[var(--dial-fg)]"
            >
              JSON <ExternalLinkIcon size={12} />
            </a>
          </div>
        </div>
      </div>

      {/* Interactive Live Preview with Isolated 5-Era Switcher */}
      <section className="dial-panel dial-card flex flex-col gap-4 p-5">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--dial-border)] pb-3">
          <span className="dial-etched">
            {lang === "vi" ? "BÀN THỬ TRỰC TIẾP · ĐỔI KỶ NGUYÊN" : "LIVE INTERACTIVE STAGE · ERA PREVIEW"}
          </span>
          <div className="dial-recessed flex flex-wrap items-center gap-1 p-1">
            <button
              type="button"
              onClick={() => setStageTheme(null)}
              className={`dial-btn dial-focus-ring cursor-pointer px-2 py-1 font-[family-name:var(--dial-font-mono)] text-[11px] font-semibold uppercase ${
                stageTheme === null
                  ? "bg-[var(--dial-accent)] text-[var(--dial-accent-fg)]"
                  : "border-transparent bg-transparent text-[var(--dial-muted)]"
              }`}
            >
              {lang === "vi" ? "Theo trang" : "Page Era"}
            </button>
            {DIAL_THEMES.map((era) => (
              <button
                key={era}
                type="button"
                onClick={() => setStageTheme(era)}
                className={`dial-btn dial-focus-ring cursor-pointer px-2 py-1 font-[family-name:var(--dial-font-mono)] text-[11px] font-semibold uppercase ${
                  stageTheme === era
                    ? "bg-[var(--dial-accent)] text-[var(--dial-accent-fg)]"
                    : "border-transparent bg-transparent text-[var(--dial-muted)]"
                }`}
              >
                {DIAL_THEME_META[era].name}
              </button>
            ))}
          </div>
        </div>

        {stageTheme ? (
          <DialProvider
            target="self"
            theme={stageTheme}
            mode={mode}
            defaultSound={false}
            className="rounded-[var(--dial-radius)] border border-[var(--dial-border)] p-5"
          >
            {entry.render(lang)}
          </DialProvider>
        ) : (
          <div className="rounded-[var(--dial-inner-radius)] bg-[var(--dial-bg)]/60 p-5 sm:p-6">
            {entry.render(lang)}
          </div>
        )}
      </section>

      {/* Install & Usage Code Grid */}
      <div className="grid gap-5 lg:grid-cols-2">
        <section className="dial-panel dial-card flex flex-col gap-3 p-5">
          <span className="dial-etched">
            {lang === "vi" ? "CÀI ĐẶT NHANH (SHADCN REGISTRY · CHẠY NGAY)" : "INSTALL (SHADCN REGISTRY · WORKS NOW)"}
          </span>
          <CodeBlock
            language="bash"
            code={`# 1. Recommended — direct shadcn Registry URL:\n${shadcnCmd}\n\n# 2. Local standalone @trungtien-org/dial-ui-cli (bundled offline assets):\n${cliCmd}`}
          />
          <p className="text-xs text-[var(--dial-muted)] leading-relaxed">
            {lang === "vi"
              ? "Tự động giải quyết mọi phụ thuộc registry qua URL đầy đủ và chuẩn hóa import alias @/components/ui/dial/*."
              : "Automatically resolves all full-URL registryDependencies and maps imports to standard @/components/ui/dial/* & @/lib/dial/* aliases."}
          </p>
        </section>

        <section className="dial-panel dial-card flex flex-col gap-3 p-5">
          <span className="dial-etched">
            {lang === "vi" ? "MÃ NGUỒN JSX MẪU" : "JSX USAGE SNIPPET"}
          </span>
          <CodeBlock filename={`${entry.slug}.tsx`} code={entry.jsx} />
        </section>
      </div>

      {/* Dependencies & Registry Graph */}
      <section className="dial-panel dial-card grid gap-5 p-5 md:grid-cols-2">
        <div className="flex flex-col gap-2">
          <span className="dial-etched">
            {lang === "vi" ? "PHỤ THUỘC REGISTRY" : "REGISTRY DEPENDENCIES"}
          </span>
          <div className="flex flex-wrap gap-2">
            {regDeps.length === 0 ? (
              <span className="text-xs text-[var(--dial-muted)]">
                {lang === "vi" ? "Không có phụ thuộc nội bộ" : "None (standalone)"}
              </span>
            ) : (
              regDeps.map((dep) => {
                const hasPage = ALL_SHOWCASE_ITEMS.some((i) => i.slug === dep);
                return hasPage ? (
                  <button
                    key={dep}
                    type="button"
                    onClick={() => onNavigate(`/docs/${dep}`)}
                    className="dial-btn dial-focus-ring cursor-pointer border border-[var(--dial-border-strong)] bg-[var(--dial-recessed)] px-2.5 py-1 font-[family-name:var(--dial-font-mono)] text-xs font-semibold text-[var(--dial-accent)] hover:border-[var(--dial-accent)]"
                  >
                    {dep}
                  </button>
                ) : (
                  <Badge key={dep} variant="outline">
                    {dep}
                  </Badge>
                );
              })
            )}
          </div>
        </div>

        <div className="flex flex-col gap-2">
          <span className="dial-etched">
            {lang === "vi" ? "GÓI NPM CẦN THIẾT" : "NPM DEPENDENCIES"}
          </span>
          <div className="flex flex-wrap gap-2">
            {(meta?.dependencies ?? []).length === 0 ? (
              <span className="text-xs text-[var(--dial-muted)]">
                {lang === "vi" ? "Chỉ cần React 19" : "React 19 peer only"}
              </span>
            ) : (
              (meta?.dependencies ?? []).map((dep) => (
                <Badge key={dep} variant="default">
                  {dep}
                </Badge>
              ))
            )}
          </div>
        </div>
      </section>

      {/* Extracted TypeScript Props / API Reference Table */}
      <section className="dial-panel dial-card flex flex-col gap-3 p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="dial-etched">
            {lang === "vi" ? "BẢNG PROPS / API (TRÍCH XUẤT TỪ TYPESCRIPT)" : "PROPS & API REFERENCE (EXTRACTED FROM TS)"}
          </span>
          <Badge variant="outline">
            {(meta?.props ?? []).length} {lang === "vi" ? "thuộc tính" : "props"}
          </Badge>
        </div>

        {(meta?.props ?? []).length === 0 ? (
          <p className="text-xs text-[var(--dial-muted)] leading-relaxed">
            {lang === "vi"
              ? "Thành phần này kế thừa đầy đủ thuộc tính HTML / @base-ui/react chuẩn kèm className và data-dial-* từ DialProvider."
              : "This component forwards standard HTML / @base-ui/react primitive attributes along with className and inherits data-dial-* theme tokens from DialProvider."}
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left text-xs">
              <thead>
                <tr className="border-b border-[var(--dial-border-strong)] font-[family-name:var(--dial-font-mono)] text-[11px] uppercase text-[var(--dial-muted)]">
                  <th className="py-2 pr-4">Prop</th>
                  <th className="py-2 pr-4">{lang === "vi" ? "Kiểu dữ liệu" : "Type"}</th>
                  <th className="py-2 pr-4">{lang === "vi" ? "Bắt buộc" : "Required"}</th>
                  <th className="py-2">{lang === "vi" ? "Mô tả" : "Description"}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--dial-border)]">
                {(meta?.props ?? []).map((p) => (
                  <tr key={`${p.interfaceName}-${p.name}`}>
                    <td className="py-2.5 pr-4 font-[family-name:var(--dial-font-mono)] font-bold text-[var(--dial-accent)]">
                      {p.name}
                    </td>
                    <td className="py-2.5 pr-4 font-[family-name:var(--dial-font-mono)] text-[var(--dial-fg)]">
                      {p.type}
                    </td>
                    <td className="py-2.5 pr-4 font-[family-name:var(--dial-font-mono)] text-[var(--dial-muted)]">
                      {p.optional ? (lang === "vi" ? "Tùy chọn" : "Optional") : lang === "vi" ? "Bắt buộc" : "Required"}
                    </td>
                    <td className="py-2.5 text-[var(--dial-muted)]">
                      {p.description || "—"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* Keyboard & Accessibility Notes */}
      <section className="dial-panel dial-card flex flex-col gap-2 p-5">
        <span className="dial-etched">
          {lang === "vi" ? "BÀN PHÍM, KHẢ NĂNG TIẾP CẬN & GIẢM CHUYỂN ĐỘNG" : "KEYBOARD, ACCESSIBILITY & REDUCED MOTION"}
        </span>
        <ul className="grid gap-1.5 text-xs text-[var(--dial-muted)] sm:grid-cols-2">
          <li>
            •{" "}
            {lang === "vi"
              ? "Hỗ trợ điều hướng Tab, vòng :focus-visible đạt tương phản WCAG AA trên cả 10 tổ hợp era × mode."
              : "Full Tab navigation with WCAG AA high-contrast :focus-visible ring across all 10 era × mode combinations."}
          </li>
          <li>
            •{" "}
            {lang === "vi"
              ? "Tự động tôn trọng prefers-reduced-motion của hệ điều hành thông qua DialProvider."
              : "Automatically respects OS prefers-reduced-motion media query via DialProvider."}
          </li>
          <li>
            •{" "}
            {lang === "vi"
              ? "Các núm xoay & thanh trượt hỗ trợ Arrow, Shift+Arrow (chỉnh tinh), PageUp/Down, Home/End và nhấp đúp để reset."
              : "Rotary & fader controls support Arrow, Shift+Arrow fine-tune, PageUp/Down, Home/End, and double-click reset."}
          </li>
          <li>
            •{" "}
            {lang === "vi"
              ? "Tương thích hoàn toàn với dấu tiếng Việt và số liệu thẳng hàng tabular-nums."
              : "Crisp bilingual EN/VI typography with non-jittering tabular-nums numeric readouts."}
          </li>
        </ul>
      </section>

      {/* Prev / Next Navigation */}
      <nav
        aria-label="Component pagination"
        className="flex flex-wrap items-center justify-between gap-3 border-t border-[var(--dial-border)] pt-4"
      >
        {prevItem ? (
          <Button
            variant="secondary"
            size="sm"
            onClick={() => onNavigate(`/docs/${prevItem.slug}`)}
          >
            <ChevronLeftIcon size={14} />
            {prevItem.title}
          </Button>
        ) : (
          <span />
        )}
        {nextItem ? (
          <Button
            variant="secondary"
            size="sm"
            onClick={() => onNavigate(`/docs/${nextItem.slug}`)}
          >
            {nextItem.title}
            <ChevronRightIcon size={14} />
          </Button>
        ) : (
          <span />
        )}
      </nav>
    </article>
  );
}
