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
  type DialMode,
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
import { copyTextToClipboard } from "../lib/clipboard";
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

const GESTURE_HINTS: Record<string, { en: string; vi: string }> = {
  "rotary-knob": {
    en: "Drag vertically/diagonally, scroll wheel, or press Arrow / Shift+Arrow; double-click resets.",
    vi: "Kéo dọc/chéo, cuộn chuột hoặc dùng phím mũi tên / Shift+Mũi tên; nhấp đúp để đặt lại.",
  },
  "detent-fader": {
    en: "Drag vertically, scroll wheel, or use Arrow / Shift+Arrow; snaps magnetically near unity.",
    vi: "Kéo dọc, cuộn chuột hoặc dùng phím mũi tên / Shift+Mũi tên; tự hít nhẹ tại mốc 0 dB.",
  },
  "xy-pad": {
    en: "Drag puck or use Arrow / Shift+Arrow keys; toggle axis lock (free → X → Y) or Home to center.",
    vi: "Kéo điểm ngắm hoặc dùng phím mũi tên / Shift+Mũi tên; khóa trục (tự do → X → Y) hoặc bấm Home về tâm.",
  },
  "toggle-guard-switch": {
    en: "Two-step interlock: lift the red guard cover first, then flip the toggle switch.",
    vi: "Khóa an toàn 2 bước: mở nắp bảo vệ trước rồi mới gạt công tắc.",
  },
  "patch-cable-board": {
    en: "Click or drag from an OUT jack to an IN jack to patch; click a connected cable to unplug.",
    vi: "Nhấn hoặc kéo từ cổng OUT sang cổng IN để cắm dây; nhấn vào dây đang nối để rút.",
  },
  "slide-to-confirm": {
    en: "Drag slider >=82% to arm, or focus and press Enter / Space.",
    vi: "Kéo nút trượt >=82% để kích hoạt, hoặc focus rồi nhấn Enter / Space.",
  },
  "field-recorder": {
    en: "Local synth memo tape (no mic capture): press REC, tap C4–B4 pads, then press PLAY or hold platter to brake.",
    vi: "Băng ghi nốt synth cục bộ (không thu micro): bấm REC, gõ pad C4–B4 rồi bấm PLAY hoặc giữ đĩa để phanh.",
  },
  "modulation-matrix": {
    en: "Click any cell to step bipolar depth (-100%..+100%) or use ArrowUp/Down when focused.",
    vi: "Nhấn từng ô để đổi độ sâu điều chế (-100%..+100%) hoặc dùng mũi tên Lên/Xuống khi focus.",
  },
};

function DialStylesPreview({ lang }: { lang: Lang }) {
  return (
    <div className="grid gap-3 sm:grid-cols-5">
      {DIAL_THEMES.map((era) => {
        const info = DIAL_THEME_META[era];
        return (
          <DialProvider
            key={era}
            target="self"
            theme={era}
            mode={info.nativeMode}
            defaultSound={false}
            className="dial-chassis rounded-[var(--dial-radius)] border border-[var(--dial-border-strong)] p-3"
          >
            <div className="flex flex-col gap-2">
              <div className="flex items-center justify-between gap-1">
                <span className="font-[family-name:var(--dial-font-display)] text-xs font-bold text-[var(--dial-fg)]">
                  {info.name}
                </span>
                <span className="h-2.5 w-2.5 rounded-full bg-[var(--dial-accent)]" />
              </div>
              <div className="dial-recessed px-2 py-1 font-[family-name:var(--dial-font-mono)] text-[11px] text-[var(--dial-muted)]">
                {info.modelCode}
              </div>
              <div className="flex items-center gap-1">
                <span className="h-3 flex-1 rounded-sm bg-[var(--dial-surface)] border border-[var(--dial-border)]" />
                <span className="h-3 flex-1 rounded-sm bg-[var(--dial-accent)]" />
                <span className="h-3 flex-1 rounded-sm bg-[var(--dial-accent-2)]" />
                <span className="h-3 flex-1 rounded-sm bg-[var(--dial-screen-bg)]" />
              </div>
              <span className="text-[11px] text-[var(--dial-muted)]">
                {lang === "vi" ? `Mặc định: ${info.nativeMode}` : `Native: ${info.nativeMode}`}
              </span>
            </div>
          </DialProvider>
        );
      })}
    </div>
  );
}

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
  const [stageMode, setStageMode] = React.useState<DialMode | null>(null);
  const [previewKey, setPreviewKey] = React.useState(0);
  const [copyState, setCopyState] = React.useState<"idle" | "copied" | "error">("idle");
  const copyTimerRef = React.useRef<number | null>(null);
  const copyReqRef = React.useRef(0);

  React.useEffect(() => {
    setStageTheme(null);
    setStageMode(null);
    setPreviewKey(0);
    setCopyState("idle");
  }, [slug]);

  React.useEffect(() => {
    return () => {
      if (copyTimerRef.current !== null) window.clearTimeout(copyTimerRef.current);
    };
  }, []);

  const index = ALL_SHOWCASE_ITEMS.findIndex((item) => item.slug === slug);
  const entry = index >= 0 ? ALL_SHOWCASE_ITEMS[index] : null;
  const meta = META_MAP[slug];

  if (!entry && !meta) {
    return null;
  }

  const isStyleFoundation = slug === "dial-styles" && !entry;
  const displayTitle = entry?.title ?? meta.title;
  const displayDesc = entry
    ? lang === "vi"
      ? entry.descVi
      : entry.descEn
    : lang === "vi"
      ? "Gói nền tảng CSS chứa biến --dial-*, bề mặt phần cứng và toàn bộ 5 kỷ nguyên (Rams, Field, Eurorack, Avionics, Oscilloscope) ở chế độ Sáng & Tối."
      : meta.description;
  const displayTypeLabel = isStyleFoundation
    ? lang === "vi"
      ? "Nền tảng CSS"
      : "CSS Foundation"
    : entry?.type === "block"
      ? lang === "vi"
        ? "Khối"
        : "Block"
      : "UI";

  const prevItem = index > 0 ? ALL_SHOWCASE_ITEMS[index - 1] : null;
  const nextItem =
    index >= 0 && index < ALL_SHOWCASE_ITEMS.length - 1
      ? ALL_SHOWCASE_ITEMS[index + 1]
      : null;

  const shadcnCmd = `npx shadcn@latest add ${REGISTRY_BASE}/${slug}.json`;
  const cliCmd = `node packages/cli/dist/index.js add ${slug}`;
  const baseSnippet =
    entry?.jsx ??
    `/* In your global stylesheet (e.g. src/index.css): */\n@import "./styles/dial/index.css";`;
  const usageSnippet =
    !isStyleFoundation && (stageTheme || stageMode)
      ? `<DialProvider${stageTheme ? ` theme="${stageTheme}"` : ""}${stageMode ? ` mode="${stageMode}"` : ""} target="self">\n${baseSnippet
          .split("\n")
          .map((line) => `  ${line}`)
          .join("\n")}\n</DialProvider>`
      : baseSnippet;
  const gestureHint = GESTURE_HINTS[slug];

  const regDeps = (meta?.registryDependencies ?? []).map((url) => {
    const m = url.match(/\/r\/([^/]+)\.json$/);
    return m ? m[1] : url;
  });

  const copyCommand = async (cmd: string) => {
    const reqId = ++copyReqRef.current;
    if (copyTimerRef.current !== null) {
      window.clearTimeout(copyTimerRef.current);
      copyTimerRef.current = null;
    }
    const ok = await copyTextToClipboard(cmd);
    if (reqId !== copyReqRef.current) return;
    if (ok) {
      setCopyState("copied");
      notify({
        title: lang === "vi" ? "Đã sao chép lệnh cài" : "Install command copied",
        description: cmd,
        tone: "success",
      });
      copyTimerRef.current = window.setTimeout(() => {
        if (reqId === copyReqRef.current) setCopyState("idle");
      }, 1400);
    } else {
      setCopyState("error");
      notify({
        title: lang === "vi" ? "Không thể truy cập clipboard" : "Clipboard unavailable",
        description:
          lang === "vi"
            ? "Vui lòng chọn lệnh trong mục Cài đặt bên dưới để sao chép thủ công."
            : "Select the command in the Installation block below to copy manually.",
        tone: "warning",
      });
    }
  };

  const activePreviewMode = stageMode ?? mode;

  return (
    <article className="mx-auto flex w-full max-w-5xl flex-col gap-8">
      {/* Clean Documentation Header & Breadcrumb (calm typography, zero hardware clutter) */}
      <header className="flex flex-col gap-3 border-b border-[var(--dial-border)] pb-6">
        <nav
          aria-label="Breadcrumb"
          className="flex flex-wrap items-center gap-2 text-xs text-[var(--dial-muted)]"
        >
          <button
            type="button"
            onClick={() => onNavigate("/")}
            className="dial-focus-ring cursor-pointer hover:text-[var(--dial-accent)]"
          >
            {lang === "vi" ? "Tổng quan" : "Overview"}
          </button>
          <span aria-hidden="true">/</span>
          <button
            type="button"
            onClick={() => onNavigate(entry?.type === "block" ? "/blocks" : "/components")}
            className="dial-focus-ring cursor-pointer hover:text-[var(--dial-accent)]"
          >
            {entry?.type === "block"
              ? lang === "vi"
                ? "Khối"
                : "Blocks"
              : lang === "vi"
                ? "Danh mục"
                : "Catalog"}
          </button>
          <span aria-hidden="true">/</span>
          <span className="font-[family-name:var(--dial-font-mono)] font-semibold text-[var(--dial-fg)]">
            {slug}
          </span>
        </nav>

        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="flex flex-col gap-2">
            <div className="flex flex-wrap items-center gap-2.5">
              <h1 className="font-[family-name:var(--dial-font-display)] text-2xl font-bold tracking-tight text-[var(--dial-fg)] sm:text-4xl">
                {displayTitle}
              </h1>
              <Badge variant={entry?.type === "block" ? "accent" : "outline"}>
                {displayTypeLabel}
              </Badge>
              <code className="rounded bg-[var(--dial-recessed)] px-2 py-0.5 font-[family-name:var(--dial-font-mono)] text-xs text-[var(--dial-muted)]">
                {slug}
              </code>
            </div>
            <p className="max-w-3xl text-sm text-[var(--dial-muted)] leading-relaxed sm:text-base">
              {displayDesc}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Button size="sm" variant="primary" onClick={() => void copyCommand(shadcnCmd)}>
              {copyState === "copied" ? <CheckIcon size={13} /> : <CopyIcon size={13} />}
              {copyState === "copied"
                ? lang === "vi"
                  ? "Đã chép lệnh"
                  : "Copied"
                : copyState === "error"
                  ? lang === "vi"
                    ? "Thử chép lại"
                    : "Retry copy"
                  : lang === "vi"
                    ? "Chép lệnh shadcn"
                    : "Copy shadcn add"}
            </Button>
            <a
              href={`${REGISTRY_BASE}/${slug}.json`}
              target="_blank"
              rel="noreferrer"
              className="dial-focus-ring inline-flex h-8 items-center gap-1.5 rounded-[var(--dial-radius-sm)] border border-[var(--dial-border-strong)] bg-[var(--dial-surface-elevated)] px-3 font-[family-name:var(--dial-font-mono)] text-xs font-semibold text-[var(--dial-fg)] hover:border-[var(--dial-accent)]"
            >
              JSON <ExternalLinkIcon size={12} />
            </a>
          </div>
        </div>
      </header>

      {/* Isolated Tactile Hardware Live Stage (visually distinct from calm prose below) */}
      <section
        aria-label={lang === "vi" ? "Bàn thử tương tác trực tiếp" : "Live interactive preview"}
        className="flex flex-col gap-4 rounded-[var(--dial-radius)] border border-[var(--dial-border-strong)] bg-[var(--dial-surface)] p-4 sm:p-5"
      >
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--dial-border)] pb-3">
          <h2 className="font-[family-name:var(--dial-font-mono)] text-xs font-bold tracking-[0.06em] text-[var(--dial-fg)] uppercase">
            {lang === "vi" ? "Bàn thử trực tiếp · Đổi kỷ nguyên & sáng/tối" : "Live Interactive Preview · Era & Mode"}
          </h2>

          {!isStyleFoundation && (
            <div className="flex flex-wrap items-center gap-2">
              <div className="dial-recessed flex flex-wrap items-center gap-1 p-1">
                <button
                  type="button"
                  onClick={() => setStageTheme(null)}
                  className={`dial-focus-ring cursor-pointer rounded-[var(--dial-recessed-inner-radius)] px-2 py-1 text-xs font-semibold ${
                    stageTheme === null
                      ? "bg-[var(--dial-accent)] text-[var(--dial-accent-fg)]"
                      : "text-[var(--dial-muted)] hover:text-[var(--dial-fg)]"
                  }`}
                >
                  {lang === "vi" ? "Theo trang" : "Page Era"}
                </button>
                {DIAL_THEMES.map((era) => (
                  <button
                    key={era}
                    type="button"
                    onClick={() => setStageTheme(era)}
                    className={`dial-focus-ring cursor-pointer rounded-[var(--dial-recessed-inner-radius)] px-2 py-1 text-xs font-semibold ${
                      stageTheme === era
                        ? "bg-[var(--dial-accent)] text-[var(--dial-accent-fg)]"
                        : "text-[var(--dial-muted)] hover:text-[var(--dial-fg)]"
                    }`}
                  >
                    {DIAL_THEME_META[era].name}
                  </button>
                ))}
              </div>

              <div className="dial-recessed inline-flex items-center gap-1 p-1">
                {(["light", "dark"] as const).map((m) => (
                  <button
                    key={m}
                    type="button"
                    aria-pressed={activePreviewMode === m}
                    onClick={() => setStageMode(m)}
                    className={`dial-focus-ring cursor-pointer rounded-[var(--dial-recessed-inner-radius)] px-2 py-1 text-xs font-semibold capitalize ${
                      activePreviewMode === m
                        ? "bg-[var(--dial-accent)] text-[var(--dial-accent-fg)]"
                        : "text-[var(--dial-muted)] hover:text-[var(--dial-fg)]"
                    }`}
                  >
                    {m === "light" ? (lang === "vi" ? "Sáng" : "Light") : lang === "vi" ? "Tối" : "Dark"}
                  </button>
                ))}
              </div>

              <button
                type="button"
                aria-label={lang === "vi" ? "Đặt lại bàn thử" : "Reset live preview"}
                onClick={() => {
                  setStageTheme(null);
                  setStageMode(null);
                  setPreviewKey((k) => k + 1);
                }}
                className="dial-focus-ring cursor-pointer rounded-[var(--dial-radius-sm)] border border-[var(--dial-border-strong)] bg-[var(--dial-surface-elevated)] px-2.5 py-1 text-xs font-semibold text-[var(--dial-fg)] hover:border-[var(--dial-accent)]"
              >
                {lang === "vi" ? "Đặt lại" : "Reset"}
              </button>
            </div>
          )}
        </div>

        {gestureHint && (
          <p className="text-xs text-[var(--dial-muted)] leading-relaxed">
            {lang === "vi" ? gestureHint.vi : gestureHint.en}
          </p>
        )}

        {isStyleFoundation ? (
          <DialStylesPreview lang={lang} />
        ) : stageTheme || stageMode ? (
          <DialProvider
            key={`${slug}-${previewKey}`}
            target="self"
            theme={stageTheme ?? undefined}
            mode={activePreviewMode}
            defaultSound={false}
            className="dial-chassis rounded-[var(--dial-inner-radius)] border border-[var(--dial-border)] p-5"
          >
            {entry!.render(lang)}
          </DialProvider>
        ) : (
          <div
            key={`${slug}-${previewKey}`}
            className="rounded-[var(--dial-inner-radius)] bg-[var(--dial-bg)]/65 p-5 sm:p-6"
          >
            {entry!.render(lang)}
          </div>
        )}
      </section>

      {/* Calm Editorial Documentation Sections: Install & Usage (clean dividers, no card-around-everything clutter) */}
      <div className="grid gap-8 border-t border-[var(--dial-border)] pt-7 lg:grid-cols-2">
        <section className="flex flex-col gap-3">
          <h2 className="font-[family-name:var(--dial-font-display)] text-base font-bold text-[var(--dial-fg)]">
            {lang === "vi" ? "Cài đặt" : "Installation"}
          </h2>
          <CodeBlock
            language="bash"
            code={`# 1. shadcn Registry URL (recommended):\n${shadcnCmd}\n\n# 2. Local standalone CLI (bundled offline):\n${cliCmd}`}
          />
          <p className="text-xs text-[var(--dial-muted)] leading-relaxed">
            {lang === "vi"
              ? "Tự động cài mọi phụ thuộc qua full-URL registryDependencies và viết sẵn đường dẫn alias @/components/ui/dial/*."
              : "Resolves full-URL registryDependencies automatically and writes imports using standard @/components/ui/dial/* and @/lib/dial/* aliases."}
          </p>
        </section>

        <section className="flex flex-col gap-3">
          <h2 className="font-[family-name:var(--dial-font-display)] text-base font-bold text-[var(--dial-fg)]">
            {lang === "vi" ? "Ví dụ sử dụng" : "Usage"}
          </h2>
          <CodeBlock filename={isStyleFoundation ? "index.css" : `${slug}.tsx`} code={usageSnippet} />
        </section>
      </div>

      {/* Dependencies Graph */}
      <section className="grid gap-6 border-t border-[var(--dial-border)] pt-7 md:grid-cols-2">
        <div className="flex flex-col gap-2.5">
          <h2 className="font-[family-name:var(--dial-font-display)] text-sm font-bold text-[var(--dial-fg)]">
            {lang === "vi" ? "Phụ thuộc Registry" : "Registry Dependencies"}
          </h2>
          <div className="flex flex-wrap gap-2">
            {regDeps.length === 0 ? (
              <span className="text-sm text-[var(--dial-muted)]">
                {lang === "vi" ? "Không có phụ thuộc nội bộ" : "None (standalone)"}
              </span>
            ) : (
              regDeps.map((dep) => {
                const hasPage = Boolean(META_MAP[dep]);
                return hasPage ? (
                  <button
                    key={dep}
                    type="button"
                    onClick={() => onNavigate(`/docs/${dep}`)}
                    className="dial-focus-ring cursor-pointer rounded-[var(--dial-radius-sm)] border border-[var(--dial-border)] bg-[var(--dial-recessed)] px-2.5 py-1 font-[family-name:var(--dial-font-mono)] text-xs font-semibold text-[var(--dial-accent)] hover:border-[var(--dial-accent)]"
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

        <div className="flex flex-col gap-2.5">
          <h2 className="font-[family-name:var(--dial-font-display)] text-sm font-bold text-[var(--dial-fg)]">
            {lang === "vi" ? "Gói npm cần thiết" : "npm Dependencies"}
          </h2>
          <div className="flex flex-wrap gap-2">
            {(meta?.dependencies ?? []).length === 0 ? (
              <span className="text-sm text-[var(--dial-muted)]">
                {lang === "vi" ? "Chỉ cần React 19 peer" : "React 19 peer only"}
              </span>
            ) : (
              (meta?.dependencies ?? []).map((dep) => (
                <Badge key={dep} variant="outline">
                  {dep}
                </Badge>
              ))
            )}
          </div>
        </div>
      </section>

      {/* Extracted TypeScript Props / API Table (calm high-legibility layout) */}
      <section className="flex flex-col gap-3 border-t border-[var(--dial-border)] pt-7">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-[family-name:var(--dial-font-display)] text-base font-bold text-[var(--dial-fg)]">
            {lang === "vi" ? "Bảng Props / API (trích xuất từ TypeScript)" : "Props & API Reference"}
          </h2>
          <span className="font-[family-name:var(--dial-font-mono)] text-xs text-[var(--dial-muted)]">
            {(meta?.props ?? []).length} {lang === "vi" ? "thuộc tính" : "props"}
          </span>
        </div>

        {(meta?.props ?? []).length === 0 ? (
          <p className="text-sm text-[var(--dial-muted)] leading-relaxed">
            {isStyleFoundation
              ? lang === "vi"
                ? "Cung cấp bộ biến CSS --dial-* kích hoạt bằng thuộc tính data-dial-theme và data-dial-mode trên gốc tài liệu hoặc DialProvider cô lập."
                : "Exposes the --dial-* CSS custom property system activated via data-dial-theme and data-dial-mode attributes on document root or scoped DialProvider."
              : lang === "vi"
                ? "Thành phần này chuyển tiếp đầy đủ thuộc tính HTML / @base-ui/react chuẩn kèm className và kế thừa biến giao diện từ DialProvider."
                : "Forwards standard HTML / @base-ui/react primitive attributes along with className and inherits theme tokens from DialProvider."}
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-[var(--dial-border)] text-xs font-semibold text-[var(--dial-muted)]">
                  <th className="py-2.5 pr-4">Prop</th>
                  <th className="py-2.5 pr-4">{lang === "vi" ? "Kiểu dữ liệu" : "Type"}</th>
                  <th className="py-2.5 pr-4">{lang === "vi" ? "Bắt buộc" : "Required"}</th>
                  <th className="py-2.5">{lang === "vi" ? "Mô tả" : "Description"}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--dial-border)]/70">
                {(meta?.props ?? []).map((p) => (
                  <tr key={`${p.interfaceName}-${p.name}`}>
                    <td className="py-3 pr-4 font-[family-name:var(--dial-font-mono)] text-xs font-bold text-[var(--dial-accent)]">
                      {p.name}
                    </td>
                    <td className="py-3 pr-4 font-[family-name:var(--dial-font-mono)] text-xs text-[var(--dial-fg)]">
                      {p.type}
                    </td>
                    <td className="py-3 pr-4 text-xs text-[var(--dial-muted)]">
                      {p.optional
                        ? lang === "vi"
                          ? "Tùy chọn"
                          : "Optional"
                        : lang === "vi"
                          ? "Bắt buộc"
                          : "Required"}
                    </td>
                    <td className="py-3 text-xs text-[var(--dial-muted)] leading-relaxed">
                      {p.description || "—"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* Keyboard, Focus & Motion Notes */}
      <section className="flex flex-col gap-2.5 border-t border-[var(--dial-border)] pt-7">
        <h2 className="font-[family-name:var(--dial-font-display)] text-base font-bold text-[var(--dial-fg)]">
          {lang === "vi" ? "Bàn phím, tương phản & giảm chuyển động" : "Keyboard, Contrast & Reduced Motion"}
        </h2>
        <ul className="grid gap-2 text-sm text-[var(--dial-muted)] leading-relaxed sm:grid-cols-2">
          <li>
            •{" "}
            {lang === "vi"
              ? "Hỗ trợ điều hướng Tab và vòng :focus-visible rõ ràng; các cặp token chữ/nền chính được kiểm thử tương phản tự động trong bộ Vitest trên đủ 5 kỷ nguyên × Sáng/Tối."
              : "Supports keyboard Tab navigation with clear :focus-visible outlines; core surface/foreground token pairs are contrast-tested in Vitest across all 5 eras × Light/Dark."}
          </li>
          <li>
            •{" "}
            {lang === "vi"
              ? "Đồng bộ tự động với tùy chọn prefers-reduced-motion của hệ điều hành qua DialProvider."
              : "Syncs automatically with OS prefers-reduced-motion settings via DialProvider."}
          </li>
          <li>
            •{" "}
            {lang === "vi"
              ? "Các điều khiển xoay, trượt và bàn XY hỗ trợ phím mũi tên, Shift+Mũi tên (chỉnh tinh), Home/End và nhấp đúp để đặt lại."
              : "Rotary, fader, and XY controls support Arrow keys, Shift+Arrow fine adjustments, Home/End, and double-click reset."}
          </li>
          <li>
            •{" "}
            {lang === "vi"
              ? "Hiển thị dấu tiếng Việt rõ nét cùng số liệu thẳng hàng tabular-nums."
              : "Crisp Vietnamese & English diacritics with non-jittering tabular-nums numeric readouts."}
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
