import {
  Badge,
  Button,
  DIAL_THEMES,
  DIAL_THEME_META,
  DialProvider,
  LedIndicator,
  Progress,
  RotaryKnob,
  useDial,
} from "dial-ui";
import type { CopyDict, Lang } from "../i18n";

export function FiveErasShowcase({
  copy,
  lang,
}: {
  copy: CopyDict["eras"];
  lang: Lang;
}) {
  const { theme: activeTheme, setTheme, mode, playSound } = useDial();

  return (
    <section className="flex flex-col gap-6">
      <div className="flex flex-col gap-2">
        <span className="dial-etched">{copy.eyebrow}</span>
        <h2 className="font-[family-name:var(--dial-font-display)] text-2xl font-bold tracking-tight text-[var(--dial-fg)] sm:text-3xl">
          {copy.title}
        </h2>
        <p className="max-w-2xl text-sm text-[var(--dial-muted)] leading-relaxed">
          {copy.subtitle}
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-5">
        {DIAL_THEMES.map((eraId, idx) => {
          const meta = DIAL_THEME_META[eraId];
          const isCurrent = activeTheme === eraId;

          return (
            <DialProvider
              key={eraId}
              target="self"
              theme={eraId}
              mode={mode}
              defaultSound={false}
              className={`rounded-[var(--dial-radius-lg)] border p-3.5 transition-all ${
                isCurrent
                  ? "border-[var(--dial-accent)] ring-2 ring-[var(--dial-accent)]"
                  : "border-[var(--dial-border-strong)]"
              }`}
            >
              <div className="flex h-full flex-col justify-between gap-4">
                <div className="flex flex-col gap-2">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-[family-name:var(--dial-font-mono)] text-xs font-bold tracking-wider uppercase text-[var(--dial-fg)]">
                      0{idx + 1} · {meta.name}
                    </span>
                    <Badge variant={isCurrent ? "accent" : "default"}>
                      {mode}
                    </Badge>
                  </div>
                  <div className="text-xs font-semibold text-[var(--dial-accent)]">
                    {lang === "vi" ? meta.eraVi : meta.era}
                  </div>
                  <p className="text-xs text-[var(--dial-muted)] leading-relaxed">
                    {lang === "vi" ? meta.taglineVi : meta.tagline}
                  </p>
                </div>

                {/* Live Mini Hardware Specimen */}
                <div className="dial-panel flex flex-col gap-3 p-3">
                  <div className="flex items-center justify-between gap-2">
                    <RotaryKnob
                      size="sm"
                      defaultValue={40 + idx * 12}
                      detents={9}
                      label="GAIN"
                    />
                    <div className="flex flex-col items-end gap-2">
                      <LedIndicator on color={idx === 3 ? "amber" : idx === 4 ? "green" : "accent"} size="sm" label="RDY" />
                      <span className="dial-screen px-2 py-0.5 text-[11px] font-bold">
                        {(1.2 + idx * 0.45).toFixed(2)}V
                      </span>
                    </div>
                  </div>
                  <Progress value={42 + idx * 13} segmented />
                </div>

                <Button
                  variant={isCurrent ? "primary" : "hardware"}
                  size="sm"
                  className="w-full"
                  onClick={() => {
                    playSound("detent", (idx + 1) / DIAL_THEMES.length);
                    setTheme(eraId);
                  }}
                >
                  {isCurrent ? copy.activeBtn : copy.applyBtn}
                </Button>
              </div>
            </DialProvider>
          );
        })}
      </div>
    </section>
  );
}
