import * as React from "react";
import {
  AvatarGroup,
  Button,
  ColorSwatchPicker,
  CopyField,
  InlineEdit,
  OscSparkline,
  PrecisionStepper,
  SafetySlideSwitch,
  SegmentedSwitch,
  SignalRating,
  StatusLed,
  TechCallout,
} from "dial-ui";
import { SineWaveIcon, SquareWaveIcon, TriangleWaveIcon } from "dial-ui/icons";
import { INVENTORY_STATS } from "../catalog/stats";
import type { Lang } from "../i18n";

export function MicroBenchSection({
  lang,
  onNavigate,
}: {
  lang: Lang;
  onNavigate: (path: string) => void;
}) {
  const [wave, setWave] = React.useState<"sine" | "tri" | "sqr">("sine");
  const [bpm, setBpm] = React.useState(124);
  const [drive, setDrive] = React.useState(4);
  const [channelTag, setChannelTag] = React.useState(
    lang === "vi" ? "SYNTH CHÍNH" : "MASTER SYNTH",
  );
  const [armed, setArmed] = React.useState(false);
  const [finish, setFinish] = React.useState("braun-orange");

  return (
    <section className="flex flex-col gap-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="flex flex-col gap-2">
          <span className="dial-etched">
            {lang === "vi"
              ? "MỚI TRONG v2.4.0 · 12 VI THÀNH PHẦN PHẦN CỨNG"
              : "NEW IN v2.4.0 · 12 TACTILE MICRO-COMPONENTS"}
          </span>
          <h2 className="dial-display-title font-[family-name:var(--dial-font-display)] text-2xl font-bold tracking-tight text-[var(--dial-fg)] sm:text-3xl">
            {lang === "vi"
              ? "Tinh chỉnh xúc giác & 12 công cụ đo đạc nhỏ gọn."
              : "Tactile micro-controls engineered for daily instrument UI."}
          </h2>
          <p className="max-w-3xl text-sm leading-relaxed text-[var(--dial-muted)]">
            {lang === "vi"
              ? "Đáp ứng đầy đủ nhịp nhấn xúc giác (0.97 / 0.94 / 0.90), tối đa 2 lớp viền sạch sẽ, bo góc đồng tâm và chữ số tabular-nums — mọi công tắc, bước chỉnh số, thanh trượt an toàn và dạng sóng mini đều chạy trực tiếp."
              : "Built with calibrated press detents (0.97 / 0.94 / 0.90), two-layer max surface discipline, concentric geometry, and tabular-nums readouts — every switch, stepper, interlock slider, and sparkline runs live."}
          </p>
        </div>

        <Button size="sm" variant="secondary" onClick={() => onNavigate("/components")}>
          {lang === "vi"
            ? `Xem toàn bộ ${INVENTORY_STATS.liveShowcaseCount} Mục Live`
            : `Explore All ${INVENTORY_STATS.liveShowcaseCount} Live Items`}
        </Button>
      </div>

      {/* Clean single-level panel grid (max 2 bordered layers, zero nested box-in-box bloat) */}
      <div className="grid gap-4 lg:grid-cols-12">
        {/* Left Control Strip */}
        <div className="dial-panel dial-card flex min-w-0 flex-col justify-between gap-5 p-5 lg:col-span-7">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--dial-border)] pb-3">
            <div className="flex flex-wrap items-center gap-3">
              <StatusLed status="power" label={lang === "vi" ? "NGUỒN ±12V" : "RAIL ±12V"} code="OK" />
              <StatusLed
                status={armed ? "clip" : "signal"}
                label={armed ? (lang === "vi" ? "ĐÃ KÍCH HOẠT" : "ARMED") : (lang === "vi" ? "ĐỒNG BỘ" : "SYNC LOCK")}
                code="48kHz"
                pulse
              />
            </div>
            <AvatarGroup
              size="sm"
              max={3}
              members={[
                { id: "1", name: "Minh Tran", initials: "MT", status: "online" },
                { id: "2", name: "Linh Nguyen", initials: "LN", status: "online" },
                { id: "3", name: "Kenji Sato", initials: "KS", status: "busy" },
                { id: "4", name: "Elena Rossi", initials: "ER", status: "online" },
                { id: "5", name: "Devon Park", initials: "DP", status: "offline" },
              ]}
            />
          </div>

          <div className="flex flex-wrap items-end justify-between gap-4">
            <div className="flex flex-col gap-1.5">
              <span className="dial-etched">
                {lang === "vi" ? "CÔNG TẮC GẠT · SEGMENTED" : "WAVEFORM · SEGMENTED SWITCH"}
              </span>
              <SegmentedSwitch
                value={wave}
                onValueChange={setWave}
                options={[
                  { value: "sine", label: "SINE", icon: <SineWaveIcon size={13} /> },
                  { value: "tri", label: "TRI", icon: <TriangleWaveIcon size={13} /> },
                  { value: "sqr", label: "SQR", icon: <SquareWaveIcon size={13} /> },
                ]}
              />
            </div>

            <PrecisionStepper
              label={lang === "vi" ? "NHỊP CLOCK" : "MASTER CLOCK"}
              value={bpm}
              min={40}
              max={240}
              unit="BPM"
              onValueChange={setBpm}
            />

            <SignalRating
              label={lang === "vi" ? "MỨC DRIVE" : "OUTPUT DRIVE"}
              value={drive}
              onValueChange={setDrive}
            />
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <OscSparkline
              label={lang === "vi" ? "TẢI DSP" : "DSP LOAD"}
              unit="%"
              tone="accent"
              data={[26, 32, 30, 44, 48, 45, 59, 55, 64, 61, 53, 58]}
            />
            <OscSparkline
              label={lang === "vi" ? "BIÊN ĐỘ BUS" : "BUS HEADROOM"}
              unit="dB"
              tone="success"
              data={[-8.4, -7.8, -6.5, -5.9, -4.4, -5.0, -3.8, -4.1, -3.1, -2.7, -3.4, -2.2]}
            />
          </div>

          <TechCallout
            tone="signal"
            code="CALIBRATION · v2.4"
            title={
              lang === "vi"
                ? "Tất cả 12 thành phần đều cài độc lập qua shadcn Registry"
                : "All 12 micro-components install standalone via shadcn Registry"
            }
          >
            {lang === "vi"
              ? "Tự động đồng bộ trên cả 5 kỷ nguyên (Rams, Field, Eurorack, Avionics, Oscilloscope) ở chế độ Sáng và Tối."
              : "Adapts natively across all 5 hardware eras (Rams, Field, Eurorack, Avionics, Oscilloscope) in Light & Dark modes."}
          </TechCallout>
        </div>

        {/* Right Interlock, Labeling & Swatch Strip */}
        <div className="dial-panel dial-card flex min-w-0 flex-col justify-between gap-4 p-5 lg:col-span-5">
          <div className="flex flex-col gap-2">
            <span className="dial-etched">
              {lang === "vi" ? "SỬA NHÃN TẠI CHỖ · INLINE EDIT" : "ENGRAVED LABEL · INLINE EDIT"}
            </span>
            <InlineEdit prefix="CH01" value={channelTag} onSave={setChannelTag} />
          </div>

          <div className="flex flex-col gap-2">
            <span className="dial-etched">
              {lang === "vi" ? "SAO CHÉP 1 CHẠM · COPY FIELD" : "ONE-TAP SERIAL · COPY FIELD"}
            </span>
            <CopyField
              label="PRESET"
              value={`DIAL-${wave.toUpperCase()}-${bpm}BPM-L${drive}`}
              copyLabel={lang === "vi" ? "CHÉP" : "COPY"}
              copiedLabel={lang === "vi" ? "XONG" : "COPIED"}
            />
          </div>

          <ColorSwatchPicker
            label={lang === "vi" ? "CHỌN MÀU ANOD / LED" : "ANODIZED / LED SWATCH"}
            value={finish}
            onValueChange={(id) => setFinish(id)}
          />

          <div className="flex flex-col gap-2">
            <span className="dial-etched">
              {lang === "vi" ? "KHÓA TRƯỢT AN TOÀN · SLIDE TO CONFIRM" : "SAFETY INTERLOCK · SLIDE TO CONFIRM"}
            </span>
            <SafetySlideSwitch
              label={lang === "vi" ? "TRƯỢT >=82% ĐỂ KÍCH HOẠT" : "SLIDE >=82% TO ARM"}
              confirmedLabel={lang === "vi" ? "ĐÃ KÍCH HOẠT" : "BUS ARMED"}
              confirmed={armed}
              onConfirm={() => setArmed(true)}
              onReset={() => setArmed(false)}
              tone="danger"
            />
          </div>

          <div className="flex flex-wrap gap-1.5 border-t border-[var(--dial-border)] pt-3">
            {[
              "segmented-control",
              "number-stepper",
              "status-dot",
              "slide-to-confirm",
              "sparkline",
              "empty-state",
            ].map((slug) => (
              <button
                key={slug}
                type="button"
                onClick={() => onNavigate(`/docs/${slug}`)}
                className="dial-tactile-chip dial-focus-ring cursor-pointer rounded-[var(--dial-radius-sm)] border border-[var(--dial-border)] bg-[var(--dial-recessed)] px-2 py-1 font-[family-name:var(--dial-font-mono)] text-[11px] font-semibold text-[var(--dial-fg)] hover:border-[var(--dial-accent)]"
              >
                {slug}
              </button>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
