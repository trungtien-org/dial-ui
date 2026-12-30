import { Button, Hardware404 } from "dial-ui";
import { INVENTORY_STATS } from "../catalog/stats";
import type { Lang } from "../i18n";

export function NotFoundPage({
  path,
  lang,
  onNavigate,
}: {
  path: string;
  lang: Lang;
  onNavigate: (to: string) => void;
}) {
  return (
    <section className="mx-auto flex w-full max-w-2xl flex-col gap-5 py-6">
      <div className="flex flex-col gap-1.5 text-center">
        <span className="dial-etched">
          {lang === "vi" ? "MẤT TÍN HIỆU ĐỊNH TUYẾN · HTTP 404" : "SIGNAL PATH NOT FOUND · HTTP 404"}
        </span>
        <h1 className="dial-display-title font-[family-name:var(--dial-font-display)] text-2xl font-bold text-[var(--dial-fg)] sm:text-3xl">
          {lang === "vi"
            ? `Không tìm thấy đường dẫn "${path}"`
            : `No carrier found at "${path}"`}
        </h1>
        <p className="text-sm text-[var(--dial-muted)]">
          {lang === "vi"
            ? "Xoay thanh dò về 440.0 Hz để khóa lại tín hiệu hoặc quay về danh mục chính."
            : "Tune the carrier frequency to 440.0 Hz to re-establish lock, or jump back to an active instrument bay."}
        </p>
      </div>

      <Hardware404 targetHz={440} onReturnHome={() => onNavigate("/")} />

      <div className="flex flex-wrap items-center justify-center gap-2.5">
        <Button variant="primary" size="sm" onClick={() => onNavigate("/")}>
          {lang === "vi" ? "Về Trang chủ" : "Overview"}
        </Button>
        <Button variant="secondary" size="sm" onClick={() => onNavigate("/components")}>
          {lang === "vi"
            ? `Xem ${INVENTORY_STATS.liveShowcaseCount} mục danh mục`
            : `Browse ${INVENTORY_STATS.liveShowcaseCount} Catalog Items`}
        </Button>
        <Button variant="secondary" size="sm" onClick={() => onNavigate("/docs/rotary-knob")}>
          {lang === "vi" ? "Tài liệu RotaryKnob" : "RotaryKnob Docs"}
        </Button>
      </div>
    </section>
  );
}
