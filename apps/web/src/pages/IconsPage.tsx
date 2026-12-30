import * as React from "react";
import { Badge, Input, useDialToast } from "dial-ui";
import { DIAL_ICONS, DIAL_ICON_NAMES, SearchIcon } from "dial-ui/icons";
import { copyTextToClipboard } from "../lib/clipboard";
import type { Lang } from "../i18n";

export function IconsPage({ lang }: { lang: Lang }) {
  const { notify } = useDialToast();
  const [query, setQuery] = React.useState("");

  const filtered = React.useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return DIAL_ICON_NAMES;
    return DIAL_ICON_NAMES.filter((name) => name.toLowerCase().includes(q));
  }, [query]);

  return (
    <section className="flex flex-col gap-6">
      <div className="flex flex-col gap-2">
        <div className="flex flex-wrap items-center gap-2">
          <span className="dial-etched">
            {lang === "vi" ? "BỘ ICON VECTOR KỸ THUẬT 24×24" : "24×24 PRECISION TECHNICAL VECTOR ICONS"}
          </span>
          <Badge variant="accent">{DIAL_ICON_NAMES.length} SVG</Badge>
        </div>
        <h1 className="dial-display-title font-[family-name:var(--dial-font-display)] text-2xl font-bold tracking-tight text-[var(--dial-fg)] sm:text-3xl">
          {lang === "vi"
            ? `${DIAL_ICON_NAMES.length} biểu tượng phần cứng vector mượt — không pixel.`
            : `${DIAL_ICON_NAMES.length} smooth geometric hardware vector icons.`}
        </h1>
        <p className="max-w-2xl text-sm text-[var(--dial-muted)] leading-relaxed">
          {lang === "vi"
            ? "Nhấp vào bất kỳ biểu tượng nào để sao chép thẻ JSX. Cài qua Registry JSON: npx shadcn@latest add https://trungtien-org.github.io/dial-ui/r/dial-icons.json"
            : "Click any icon to copy its JSX snippet. Install directly via shadcn Registry: npx shadcn@latest add https://trungtien-org.github.io/dial-ui/r/dial-icons.json"}
        </p>
      </div>

      <div className="max-w-md">
        <Input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={
            lang === "vi"
              ? "Lọc 71 icon kỹ thuật (VD: wave, knob, radar, play)..."
              : "Filter 71 technical icons (e.g. wave, knob, radar, play)..."
          }
          prefixLabel="SVG"
          unit={`${filtered.length}/${DIAL_ICON_NAMES.length}`}
        />
      </div>

      {filtered.length === 0 ? (
        <div role="status" className="dial-panel flex items-center gap-2 p-6 text-sm text-[var(--dial-muted)]">
          <SearchIcon size={16} />
          <span>
            {lang === "vi" ? "Không tìm thấy biểu tượng phù hợp." : "No matching technical icons found."}
          </span>
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4 md:grid-cols-6 lg:grid-cols-8">
          {filtered.map((name) => {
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
                        title: lang === "vi" ? "ĐÃ SAO CHÉP ICON JSX" : "COPIED ICON JSX",
                        description: snippet,
                        tone: "info",
                      });
                    } else {
                      notify({
                        title: lang === "vi" ? "KHÔNG THỂ SAO CHÉP" : "CLIPBOARD UNAVAILABLE",
                        description:
                          lang === "vi"
                            ? `Trình duyệt chặn clipboard. Mã JSX: ${snippet}`
                            : `Clipboard blocked. Copy manually: ${snippet}`,
                        tone: "warning",
                      });
                    }
                  });
                }}
                className="dial-panel dial-tactile dial-focus-ring flex cursor-pointer flex-col items-center gap-2 p-3.5 text-center hover:border-[var(--dial-accent)]"
              >
                <Icon size={22} className="text-[var(--dial-fg)]" />
                <span className="w-full truncate font-[family-name:var(--dial-font-mono)] text-[11px] text-[var(--dial-muted)]">
                  {name.replace(/Icon$/, "")}
                </span>
              </button>
            );
          })}
        </div>
      )}
    </section>
  );
}
