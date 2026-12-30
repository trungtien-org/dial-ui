import * as React from "react";
import {
  AvatarGroup,
  Button,
  ColorSwatchPicker,
  CopyField,
  EmptyState,
  InlineEdit,
  OscSparkline,
  PrecisionStepper,
  SafetySlideSwitch,
  SegmentedSwitch,
  SignalRating,
  StatusLed,
  TechCallout,
} from "dial-ui";
import {
  OscilloscopeIcon,
  PowerIcon,
  SineWaveIcon,
  SlidersIcon,
  SquareWaveIcon,
  TriangleWaveIcon,
} from "dial-ui/icons";
import type { ShowcaseEntry } from "./types";

function SegmentedSwitchLive({ lang }: { lang: "en" | "vi" }) {
  const [wave, setWave] = React.useState<"sine" | "tri" | "sqr">("sine");
  const [bus, setBus] = React.useState<"a" | "b" | "ab">("ab");
  return (
    <div className="flex flex-col gap-3">
      <SegmentedSwitch
        label={lang === "vi" ? "Chọn dạng sóng" : "Oscillator waveform"}
        value={wave}
        onValueChange={setWave}
        options={[
          { value: "sine", label: "SINE", icon: <SineWaveIcon size={13} /> },
          { value: "tri", label: "TRI", icon: <TriangleWaveIcon size={13} /> },
          { value: "sqr", label: "SQR", icon: <SquareWaveIcon size={13} /> },
        ]}
      />
      <SegmentedSwitch
        label={lang === "vi" ? "Định tuyến Bus" : "Output bus"}
        size="sm"
        value={bus}
        onValueChange={setBus}
        options={[
          { value: "a", label: "BUS A" },
          { value: "b", label: "BUS B" },
          { value: "ab", label: "STEREO A+B" },
        ]}
      />
    </div>
  );
}

function PrecisionStepperLive({ lang }: { lang: "en" | "vi" }) {
  const [bpm, setBpm] = React.useState(124);
  const [gain, setGain] = React.useState(-3.5);
  return (
    <div className="flex flex-wrap items-end gap-3">
      <PrecisionStepper
        label={lang === "vi" ? "NHỊP CLOCK (GIỮ ĐỂ TĂNG TỐC)" : "MASTER CLOCK (HOLD TO ACCEL)"}
        value={bpm}
        min={40}
        max={240}
        step={1}
        unit="BPM"
        onValueChange={setBpm}
      />
      <PrecisionStepper
        label={lang === "vi" ? "MỨC GAIN" : "TRIM GAIN"}
        value={gain}
        min={-24}
        max={12}
        step={0.5}
        precision={1}
        unit="dB"
        onValueChange={setGain}
      />
    </div>
  );
}

function StatusLedLive({ lang }: { lang: "en" | "vi" }) {
  return (
    <div className="flex flex-wrap items-center gap-4">
      <StatusLed status="power" label={lang === "vi" ? "NGUỒN ±12V" : "RAIL ±12V"} code="OK" />
      <StatusLed status="signal" label={lang === "vi" ? "TÍN HIỆU LOCK" : "SIGNAL LOCK"} code="48kHz" pulse />
      <StatusLed status="clip" label={lang === "vi" ? "ĐỈNH CLIP" : "PEAK CLIP"} code="+2.1dB" />
      <StatusLed status="standby" label={lang === "vi" ? "CHẾ ĐỘ CHỜ" : "STANDBY"} />
      <StatusLed status="fault" label={lang === "vi" ? "LỖI PHA" : "SYNC FAULT"} />
    </div>
  );
}

function TechCalloutLive({ lang }: { lang: "en" | "vi" }) {
  const [key, setKey] = React.useState(0);
  return (
    <div className="flex flex-col gap-2.5" key={key}>
      <TechCallout
        tone="voltage"
        code="±12V RAIL"
        title={lang === "vi" ? "Kiểm tra cực tính trước khi cắm module 3U" : "Verify ribbon polarity before powering 3U rail"}
      >
        {lang === "vi"
          ? "Sọc đỏ luôn nằm phía -12V trên bo nguồn. Đèn LED lỗi sẽ sáng nếu tải vượt 1.8A."
          : "Align red stripe to -12V on bus board. Fault LED engages above 1.8A draw."}
      </TechCallout>
      <TechCallout
        tone="signal"
        code="48kHz / 24-BIT"
        title={lang === "vi" ? "Đồng bộ Word Clock ngoài đang hoạt động" : "External word clock lock active"}
        dismissible
        onDismiss={() => window.setTimeout(() => setKey((k) => k + 1), 1600)}
      >
        {lang === "vi"
          ? "Độ trễ vòng lặp 1.4ms · Jitter đo được < 18ps."
          : "Round-trip latency 1.4ms · measured jitter under 18ps."}
      </TechCallout>
    </div>
  );
}

function CopyFieldLive({ lang }: { lang: "en" | "vi" }) {
  return (
    <div className="flex flex-col gap-2.5">
      <CopyField
        label={lang === "vi" ? "SERIAL" : "SERIAL"}
        value="DIAL-SK4-2026-8841-A"
        copyLabel={lang === "vi" ? "CHÉP" : "COPY"}
        copiedLabel={lang === "vi" ? "ĐÃ CHÉP" : "COPIED"}
      />
      <CopyField
        screen
        label="SHADCN"
        value="npx shadcn@latest add https://trungtien-org.github.io/dial-ui/r/segmented-control.json"
        copyLabel={lang === "vi" ? "CHÉP" : "COPY"}
        copiedLabel={lang === "vi" ? "XONG" : "COPIED"}
      />
    </div>
  );
}

function InlineEditLive({ lang }: { lang: "en" | "vi" }) {
  const [label, setLabel] = React.useState(
    lang === "vi" ? "KÊNH 01 · SYNTH CHÍNH" : "CH 01 · LEAD SYNTH",
  );
  return (
    <div className="flex flex-col gap-2">
      <InlineEdit
        prefix="TAG"
        value={label}
        onSave={setLabel}
        label={lang === "vi" ? "Sửa nhãn mặt máy" : "Edit channel faceplate label"}
      />
      <span className="font-[family-name:var(--dial-font-mono)] text-[11px] text-[var(--dial-muted)]">
        {lang === "vi" ? "Nhấn để sửa · Enter để lưu · Esc để hủy" : "Click to edit · Enter saves · Esc cancels"}
      </span>
    </div>
  );
}

function AvatarGroupLive({ lang }: { lang: "en" | "vi" }) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-4">
      <AvatarGroup
        max={4}
        label={lang === "vi" ? "Kỹ sư trực ca" : "On-call hardware engineers"}
        members={[
          { id: "1", name: "Minh Tran", initials: "MT", role: "Lead DSP", status: "online" },
          { id: "2", name: "Linh Nguyen", initials: "LN", role: "Synth Firmware", status: "online" },
          { id: "3", name: "Kenji Sato", initials: "KS", role: "Industrial Design", status: "busy" },
          { id: "4", name: "Elena Rossi", initials: "ER", role: "Avionics QA", status: "online" },
          { id: "5", name: "Devon Park", initials: "DP", role: "Calibration", status: "offline" },
          { id: "6", name: "An Le", initials: "AL", role: "Hardware Ops", status: "online" },
        ]}
      />
      <span className="dial-etched">
        {lang === "vi" ? "6 KỸ SƯ TRONG CA" : "6 OPERATORS ASSIGNED"}
      </span>
    </div>
  );
}

function SignalRatingLive({ lang }: { lang: "en" | "vi" }) {
  const [level, setLevel] = React.useState(4);
  return (
    <SignalRating
      label={lang === "vi" ? "MỨC TÍN HIỆU ĐẦU RA (MŨI TÊN ←/→)" : "OUTPUT DRIVE LEVEL (ARROWS ←/→)"}
      value={level}
      onValueChange={setLevel}
    />
  );
}

function OscSparklineLive({ lang }: { lang: "en" | "vi" }) {
  return (
    <div className="grid gap-3 sm:grid-cols-2">
      <OscSparkline
        label={lang === "vi" ? "TẢI CPU DSP" : "DSP ENGINE LOAD"}
        unit="%"
        tone="accent"
        data={[28, 34, 31, 46, 52, 49, 61, 58, 67, 64, 55, 62]}
        labels={["T-11", "T-10", "T-9", "T-8", "T-7", "T-6", "T-5", "T-4", "T-3", "T-2", "T-1", "NOW"]}
      />
      <OscSparkline
        label={lang === "vi" ? "BIÊN ĐỘ BUS" : "BUS HEADROOM"}
        unit="dB"
        tone="success"
        data={[-8.2, -7.6, -6.4, -5.8, -4.2, -5.1, -3.9, -4.4, -3.2, -2.8, -3.5, -2.4]}
      />
    </div>
  );
}

function SafetySlideSwitchLive({ lang }: { lang: "en" | "vi" }) {
  const [armed, setArmed] = React.useState(false);
  return (
    <div className="flex flex-col gap-2">
      <SafetySlideSwitch
        label={lang === "vi" ? "TRƯỢT >=82% ĐỂ KÍCH HOẠT" : "SLIDE >=82% TO ARM BUS"}
        confirmedLabel={lang === "vi" ? "ĐÃ KÍCH HOẠT AN TOÀN" : "MASTER BUS ARMED"}
        confirmed={armed}
        onConfirm={() => setArmed(true)}
        onReset={() => setArmed(false)}
        tone="danger"
      />
      <span className="font-[family-name:var(--dial-font-mono)] text-[11px] text-[var(--dial-muted)]">
        {lang === "vi"
          ? "Hỗ trợ kéo chuột/chạm hoặc Enter / Space trên bàn phím"
          : "Drag thumb >=82% or focus and press Enter / Space"}
      </span>
    </div>
  );
}

function ColorSwatchPickerLive({ lang }: { lang: "en" | "vi" }) {
  const [selected, setSelected] = React.useState("braun-orange");
  return (
    <ColorSwatchPicker
      label={lang === "vi" ? "VẬT LIỆU ANOD / ĐÈN LED" : "ANODIZED / LED FINISH"}
      value={selected}
      onValueChange={(id) => setSelected(id)}
    />
  );
}

function EmptyStateLive({ lang }: { lang: "en" | "vi" }) {
  const [connected, setConnected] = React.useState(false);
  return (
    <EmptyState
      code={connected ? "SYNC · 48kHz LOCKED" : "STANDBY · NO INPUT"}
      icon={connected ? <PowerIcon size={20} /> : <OscilloscopeIcon size={20} />}
      title={
        connected
          ? lang === "vi"
            ? "Đã nối tín hiệu nguồn chính"
            : "Primary signal bus connected"
          : lang === "vi"
            ? "Chưa có thiết bị MIDI / CV kết nối"
            : "No MIDI or CV instrument detected"
      }
      description={
        connected
          ? lang === "vi"
            ? "Kênh 1–4 sẵn sàng nhận lệnh đồng bộ từ bàn điều khiển."
            : "Channels 1–4 are live and synchronized to master clock."
          : lang === "vi"
            ? "Cắm dây 3.5mm hoặc kích hoạt bộ dao động nội bộ để bắt đầu đo sóng."
            : "Connect a 3.5mm patch cable or initialize the internal test oscillator."
      }
      action={
        <Button
          size="sm"
          variant={connected ? "secondary" : "primary"}
          onClick={() => setConnected((v) => !v)}
        >
          <SlidersIcon size={13} />
          {connected
            ? lang === "vi"
              ? "Đưa về chế độ chờ"
              : "Return to Standby"
            : lang === "vi"
              ? "Khởi tạo nguồn test"
              : "Init Test Oscillator"}
        </Button>
      }
    />
  );
}

export const MICRO_COMPONENTS_DEMOS: ShowcaseEntry[] = [
  {
    slug: "segmented-control",
    title: "SegmentedSwitch",
    type: "ui",
    category: "base-form",
    descEn: "Multi-position tactile switch with transform-driven sliding thumb indicator, arrow-key navigation, and Web Audio detent.",
    descVi: "Công tắc gạt nhiều nấc với sliding thumb chạy bằng transform, điều hướng phím mũi tên và âm thanh detent.",
    jsx: `<SegmentedSwitch
  defaultValue="sine"
  options={[
    { value: "sine", label: "SINE" },
    { value: "tri", label: "TRI" },
    { value: "sqr", label: "SQR" },
  ]}
/>`,
    render: (lang) => <SegmentedSwitchLive lang={lang} />,
  },
  {
    slug: "number-stepper",
    title: "PrecisionStepper",
    type: "ui",
    category: "base-form",
    descEn: "Calibrated numeric stepper (- / tabular-nums readout / +) with press-and-hold acceleration and Shift 10x stepping.",
    descVi: "Bộ chỉnh số tinh mật (- / giá trị tabular-nums / +), nhấn giữ tự tăng tốc và giữ Shift tăng 10x.",
    jsx: `<PrecisionStepper label="MASTER CLOCK" defaultValue={124} min={40} max={240} unit="BPM" />`,
    render: (lang) => <PrecisionStepperLive lang={lang} />,
  },
  {
    slug: "status-dot",
    title: "StatusLed",
    type: "ui",
    category: "base-form",
    descEn: "Machined hardware bezel status LED (power, signal, clip, standby, fault) with crisp optical dome and non-color state text.",
    descVi: "Đèn LED viền bezel phần cứng (power/signal/clip/standby/fault) gọn sạch, không chói glow, đi kèm nhãn trạng thái.",
    jsx: `<StatusLed status="signal" label="SIGNAL LOCK" code="48kHz" pulse />`,
    render: (lang) => <StatusLedLive lang={lang} />,
  },
  {
    slug: "callout",
    title: "TechCallout",
    type: "ui",
    category: "base-form",
    descEn: "Compact technical annotation and voltage/signal advisory banner with single hairline border and optional dismiss.",
    descVi: "Nhãn chú thích kỹ thuật và cảnh báo điện áp/tín hiệu gọn gàng, tối đa 1 lớp viền và có thể đóng.",
    jsx: `<TechCallout tone="voltage" code="±12V RAIL" title="Verify ribbon polarity">
  Align red stripe to -12V on bus board before powering rail.
</TechCallout>`,
    render: (lang) => <TechCalloutLive lang={lang} />,
  },
  {
    slug: "copy-field",
    title: "CopyField",
    type: "ui",
    category: "base-form",
    descEn: "One-tap hardware serial, patch preset, or CLI command copy field with recessed mono readout and live confirmation.",
    descVi: "Trường sao chép 1 chạm cho mã serial, patch preset hoặc lệnh CLI kèm phản hồi xác nhận tức thì.",
    jsx: `<CopyField label="SERIAL" value="DIAL-SK4-2026-8841-A" />`,
    render: (lang) => <CopyFieldLive lang={lang} />,
  },
  {
    slug: "inline-edit",
    title: "InlineEdit",
    type: "ui",
    category: "base-form",
    descEn: "In-place engraved faceplate label editor supporting Enter to save, Escape to cancel, and mobile-safe input sizing.",
    descVi: "Sửa nhãn khắc trên mặt máy ngay tại chỗ với Enter để lưu, Escape để hủy và cỡ chữ an toàn trên di động.",
    jsx: `<InlineEdit prefix="TAG" defaultValue="CH 01 · LEAD SYNTH" />`,
    render: (lang) => <InlineEditLive lang={lang} />,
  },
  {
    slug: "avatar-group",
    title: "AvatarGroup",
    type: "ui",
    category: "base-form",
    descEn: "Stacked operator and engineer callsign bezel group with concentric rings and tabular +N overflow counter.",
    descVi: "Nhóm kỹ sư/operator xếp chồng có viền bezel đồng tâm và bộ đếm tràn +N chuẩn tabular-nums.",
    jsx: `<AvatarGroup max={4} members={[{ id: "1", name: "Minh Tran", initials: "MT", status: "online" }]} />`,
    render: (lang) => <AvatarGroupLive lang={lang} />,
  },
  {
    slug: "rating",
    title: "SignalRating",
    type: "ui",
    category: "base-form",
    descEn: "1-to-5 LED/dB signal level selector with arrow-key navigation, hover preview, and tactile Web Audio detent.",
    descVi: "Bộ chọn mức tín hiệu 1–5 vạch LED/dB, hỗ trợ phím mũi tên, xem trước khi hover và âm thanh detent.",
    jsx: `<SignalRating label="OUTPUT DRIVE" defaultValue={4} />`,
    render: (lang) => <SignalRatingLive lang={lang} />,
  },
  {
    slug: "sparkline",
    title: "OscSparkline",
    type: "ui",
    category: "data-ops",
    descEn: "Zero-dependency miniature SVG waveform sparkline with interactive pointer/keyboard scrub and tabular-nums point readout.",
    descVi: "Dạng sóng mini SVG 0 dependency, hover hoặc dùng phím mũi tên đọc điểm số tabular-nums và độ lệch delta.",
    jsx: `<OscSparkline label="DSP LOAD" unit="%" data={[28, 34, 46, 52, 61, 58, 67]} />`,
    render: (lang) => <OscSparklineLive lang={lang} />,
  },
  {
    slug: "slide-to-confirm",
    title: "SafetySlideSwitch",
    type: "ui",
    category: "hardware",
    descEn: "Cockpit/synth safety slide-to-confirm interlock: 1:1 drag committing at >=82%, held scale(0.9), and keyboard fallback.",
    descVi: "Công tắc trượt an toàn kiểu buồng lái/synth, kéo >=82% để kích hoạt, phản hồi giữ scale(0.9) và hỗ trợ bàn phím.",
    jsx: `<SafetySlideSwitch label="SLIDE TO ARM" confirmedLabel="MASTER BUS ARMED" tone="danger" />`,
    render: (lang) => <SafetySlideSwitchLive lang={lang} />,
  },
  {
    slug: "color-swatch-picker",
    title: "ColorSwatchPicker",
    type: "ui",
    category: "base-form",
    descEn: "Tactile anodized chassis and LED phosphor color swatch picker with milled rings, arrow keys, and Web Audio detent.",
    descVi: "Bộ chọn màu vật liệu anod và đèn LED bằng swatch xúc giác, điều hướng mũi tên và phản hồi detent.",
    jsx: `<ColorSwatchPicker label="ANODIZED / LED FINISH" defaultValue="braun-orange" />`,
    render: (lang) => <ColorSwatchPickerLive lang={lang} />,
  },
  {
    slug: "empty-state",
    title: "EmptyState",
    type: "ui",
    category: "base-form",
    descEn: "Clean hardware standby empty state surface with role='status', technical icon housing, and action slot.",
    descVi: "Màn hình chờ standby gọn sạch chuẩn role='status', viền đơn tối giản và nút thao tác nhanh.",
    jsx: `<EmptyState code="STANDBY · NO INPUT" title="No instrument detected" description="Connect a 3.5mm cable." />`,
    render: (lang) => <EmptyStateLive lang={lang} />,
  },
];
