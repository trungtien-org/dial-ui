import * as React from "react";
import {
  ActionButton,
  Alert,
  AnimatedNumber,
  AnnouncementBar,
  AspectRatio,
  Avatar,
  Badge,
  Button,
  Calendar,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  Checkbox,
  CodeBlock,
  Combobox,
  Countdown,
  DatePicker,
  DialProvider,
  EmptyState,
  FileDropzone,
  FormField,
  HoldButton,
  Input,
  InputAddon,
  InputGroup,
  InputGroupInput,
  JsonInspector,
  Kbd,
  Label,
  NumberStepper,
  OtpInput,
  Progress,
  RadioGroup,
  RadioGroupItem,
  SearchInput,
  SecretField,
  Select,
  Separator,
  Skeleton,
  Slider,
  Spinner,
  Switch,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
  TagInput,
  Textarea,
  ToggleGroup,
  ToggleGroupItem,
} from "dial-ui";
import {
  CpuIcon,
  DialKnobIcon,
  OscilloscopeIcon,
  PatchCableIcon,
  RadarIcon,
  VuMeterIcon,
} from "dial-ui/icons";
import type { ShowcaseEntry } from "./types";

function AnimatedNumberLive() {
  const [val, setVal] = React.useState(440.5);
  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-wrap items-center gap-3">
        <AnimatedNumber value={val} decimals={1} suffix=" Hz" screen className="text-lg" />
        <Button
          size="sm"
          variant="hardware"
          onClick={() => setVal((v) => (v > 600 ? 220.4 : Number((v + 137.8).toFixed(1))))}
        >
          STEP VALUE
        </Button>
      </div>
      <Countdown targetSeconds={5421} size="sm" />
    </div>
  );
}

function ActionButtonLive() {
  const [count, setCount] = React.useState(0);
  return (
    <div className="flex flex-wrap items-center gap-2.5">
      <ActionButton
        onAction={async () => {
          await new Promise((r) => window.setTimeout(r, 450));
          setCount((c) => c + 1);
        }}
      >
        SYNC BUS ({count})
      </ActionButton>
      <HoldButton durationMs={900} onConfirm={() => setCount(0)}>
        HOLD TO RESET
      </HoldButton>
    </div>
  );
}

function SecretFieldLive() {
  const [token, setToken] = React.useState("dial_live_89a4f2c7e1b09d4431fa");
  return (
    <SecretField
      value={token}
      onRotate={() =>
        setToken(`dial_live_${Math.random().toString(16).slice(2, 18)}`)
      }
    />
  );
}

function ButtonLive() {
  const [busState, setBusState] = React.useState<"STANDBY" | "ENGAGED" | "CALIBRATING" | "E-STOP">("STANDBY");
  const [pressCount, setPressCount] = React.useState(0);
  const trigger = (next: typeof busState) => {
    setBusState(next);
    setPressCount((c) => c + 1);
  };
  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-wrap gap-2">
        <Button variant="primary" led={busState === "ENGAGED" ? "active" : "off"} onClick={() => trigger("ENGAGED")}>
          Primary
        </Button>
        <Button variant="secondary" onClick={() => trigger("STANDBY")}>
          Secondary
        </Button>
        <Button variant="hardware" onClick={() => trigger("CALIBRATING")}>
          Hardware
        </Button>
        <Button
          variant="recessed"
          onClick={() => {
            setBusState("STANDBY");
            setPressCount(0);
          }}
        >
          Reset
        </Button>
        <Button variant="danger" onClick={() => trigger("E-STOP")}>
          E-Stop
        </Button>
      </div>
      <div
        role="status"
        className="dial-recessed flex items-center justify-between px-3 py-1.5 font-mono text-xs"
      >
        <span className="text-[var(--dial-muted)]">BUS STATE</span>
        <span className="font-bold text-[var(--dial-fg)]">
          {busState} · {pressCount} ACTUATIONS
        </span>
      </div>
    </div>
  );
}

function AnnouncementBarLive({ lang }: { lang: "en" | "vi" }) {
  const [dismissed, setDismissed] = React.useState(false);
  const [inspected, setInspected] = React.useState(false);
  const [key, setKey] = React.useState(0);
  return (
    <div className="flex flex-col gap-2.5">
      {dismissed ? (
        <div className="flex items-center justify-between rounded-[var(--dial-radius-sm)] border border-[var(--dial-border)] px-3 py-2 text-xs text-[var(--dial-muted)]">
          <span>{lang === "vi" ? "Đã đóng thanh thông báo." : "Announcement dismissed."}</span>
          <Button
            size="sm"
            variant="secondary"
            onClick={() => {
              setDismissed(false);
              setKey((k) => k + 1);
            }}
          >
            {lang === "vi" ? "Hiện lại" : "Restore"}
          </Button>
        </div>
      ) : (
        <AnnouncementBar
          key={key}
          badge="DIAL v2.4"
          message={
            lang === "vi"
              ? "118 mục registry phần cứng & synth hoạt động trực tiếp."
              : "118 hardware & synth registry items live across 5 eras."
          }
          countdownSeconds={640}
          ctaLabel={lang === "vi" ? "KIỂM TRA" : "INSPECT"}
          onCtaClick={() => setInspected((v) => !v)}
          onDismiss={() => setDismissed(true)}
        />
      )}
      {inspected && !dismissed && (
        <div role="status" className="dial-screen px-3 py-2 text-xs">
          DIAGNOSTIC OK · 5 ERAS × 2 MODES · ALL RAILS NOMINAL
        </div>
      )}
    </div>
  );
}

function ProgressLive() {
  const [dsp, setDsp] = React.useState(78);
  const [buf, setBuf] = React.useState(54);
  return (
    <div className="flex flex-col gap-3">
      <Progress value={dsp} label="DSP LOAD" showValue segmented />
      <Progress value={buf} label="BUFFER SYNC" showValue />
      <div className="flex flex-wrap items-center gap-2">
        <Button size="sm" variant="hardware" onClick={() => setDsp((v) => Math.min(100, v + 10))}>
          +10% DSP
        </Button>
        <Button size="sm" variant="hardware" onClick={() => setBuf((v) => Math.max(0, v - 12))}>
          -12% BUF
        </Button>
        <Button
          size="sm"
          variant="secondary"
          onClick={() => {
            setDsp(78);
            setBuf(54);
          }}
        >
          Reset
        </Button>
      </div>
    </div>
  );
}

function SearchFormFieldLive() {
  const [q, setQ] = React.useState("48kHz");
  const [step, setStep] = React.useState(64);
  return (
    <div className="flex flex-col gap-3">
      <FormField label="Master Clock" code="CLK-01" description="Synced to internal TCXO crystal">
        <SearchInput value={q} onChange={(e) => setQ(e.target.value)} onClear={() => setQ("")} />
      </FormField>
      <NumberStepper value={step} onValueChange={setStep} min={0} max={128} step={4} unit="dB" />
    </div>
  );
}

export const BASE_FORM_DEMOS: ShowcaseEntry[] = [
  {
    slug: "dial-provider",
    title: "DialProvider",
    type: "ui",
    category: "base-form",
    descEn: "Root or isolated scoped hardware theme provider managing 5 eras, Light/Dark, density, tactile feel, and procedural Web Audio.",
    descVi: "Provider quản lý 5 kỷ nguyên phần cứng, Sáng/Tối, mật độ, cảm giác nhấn và âm thanh Web Audio.",
    jsx: `<DialProvider defaultTheme="eurorack" defaultMode="dark" target="self">\n  <Button variant="primary">Scoped Chassis</Button>\n</DialProvider>`,
    render: () => (
      <div className="grid grid-cols-2 gap-2">
        <DialProvider defaultTheme="rams" defaultMode="light" target="self" className="rounded-[var(--dial-radius-sm)] p-3">
          <div className="dial-etched mb-1.5">RAMS · LIGHT</div>
          <Button size="sm" variant="primary">Engage</Button>
        </DialProvider>
        <DialProvider defaultTheme="oscilloscope" defaultMode="dark" target="self" className="rounded-[var(--dial-radius-sm)] p-3">
          <div className="dial-etched mb-1.5">SCOPE · DARK</div>
          <Button size="sm" variant="primary">Beam</Button>
        </DialProvider>
      </div>
    ),
  },
  {
    slug: "dial-icons",
    title: "Dial Technical Icons (71)",
    type: "ui",
    category: "base-form",
    descEn: "71 crisp 24×24 geometric technical SVG icons across hardware, waveforms, telemetry, transport, and interface categories.",
    descVi: "71 icon SVG vector kỹ thuật 24×24 sắc nét cho phần cứng, dạng sóng, đo đạc và điều khiển.",
    jsx: `import { DialKnobIcon, OscilloscopeIcon, PatchCableIcon } from "dial-ui/icons";\n\n<OscilloscopeIcon size={20} />`,
    render: () => (
      <div className="flex flex-wrap items-center gap-2.5">
        {[DialKnobIcon, OscilloscopeIcon, PatchCableIcon, VuMeterIcon, RadarIcon, CpuIcon].map(
          (Icon, idx) => (
            <span
              key={idx}
              className="dial-recessed inline-flex h-10 w-10 items-center justify-center text-[var(--dial-fg)]"
            >
              <Icon size={20} />
            </span>
          ),
        )}
      </div>
    ),
  },
  {
    slug: "button",
    title: "Button",
    type: "ui",
    category: "base-form",
    descEn: "Tactile push-button with physical press travel, optional status LED dot, and procedural click audio.",
    descVi: "Nút nhấn công nghiệp có độ lún vật lý, đèn LED trạng thái và âm tách Web Audio.",
    jsx: `<Button variant="primary" led="active">Engage</Button>\n<Button variant="hardware">Calibrate</Button>\n<Button variant="danger">E-Stop</Button>`,
    render: () => <ButtonLive />,
  },
  {
    slug: "action-button",
    title: "ActionButton & HoldButton",
    type: "ui",
    category: "base-form",
    descEn: "Stateful async ActionButton (idle → loading → success) paired with a safety press-and-hold HoldButton.",
    descVi: "Nút ActionButton đa trạng thái kết hợp HoldButton nhấn-giữ xác nhận an toàn phần cứng.",
    jsx: `<ActionButton onAction={syncBus}>SYNC BUS</ActionButton>\n<HoldButton durationMs={900} onConfirm={reset}>HOLD TO RESET</HoldButton>`,
    render: () => <ActionButtonLive />,
  },
  {
    slug: "badge",
    title: "Badge",
    type: "ui",
    category: "base-form",
    descEn: "Etched faceplate legends and live telemetry status pills with illuminated LED dots.",
    descVi: "Nhãn khắc mặt máy và thẻ trạng thái telemetry có chấm đèn LED.",
    jsx: `<Badge variant="accent" dot>ACTIVE</Badge>\n<Badge variant="success" dot>NOMINAL</Badge>`,
    render: () => (
      <div className="flex flex-wrap gap-2">
        <Badge variant="default">CH-01</Badge>
        <Badge variant="accent" dot>ACTIVE</Badge>
        <Badge variant="success" dot>NOMINAL</Badge>
        <Badge variant="warning">CAUTION</Badge>
        <Badge variant="danger">FAULT</Badge>
      </div>
    ),
  },
  {
    slug: "card",
    title: "Card",
    type: "ui",
    category: "base-form",
    descEn: "Anodized hardware panel with optional hex rack screws and Dieter Rams speaker perforation grille.",
    descVi: "Tấm vỏ nhôm anodized có tùy chọn vít rack 4 góc và lưới loa đột lỗ kiểu Braun.",
    jsx: `<Card screws grille>\n  <CardHeader><CardTitle>Preamp Bay</CardTitle></CardHeader>\n  <CardContent>+24 dBu balanced stage</CardContent>\n</Card>`,
    render: () => (
      <Card screws grille>
        <CardHeader>
          <CardTitle>Module 01 · Preamp</CardTitle>
          <CardDescription>+24 dBu Class-A balanced stage</CardDescription>
        </CardHeader>
        <CardContent className="text-xs text-[var(--dial-muted)]">
          Machined bevel highlights adapt automatically across all 5 themes.
        </CardContent>
      </Card>
    ),
  },
  {
    slug: "input",
    title: "Input",
    type: "ui",
    category: "base-form",
    descEn: "Recessed machined input supporting prefix legends and calibrated unit suffixes (Hz, dB, ms, V).",
    descVi: "Ô nhập liệu khắc chìm có nhãn tiền tố và đơn vị đo kỹ thuật (Hz, dB, ms, V).",
    jsx: `<Input prefixLabel="CH1" unit="Hz" defaultValue="440.00" />`,
    render: () => <Input prefixLabel="CH1" unit="Hz" defaultValue="440.00" />,
  },
  {
    slug: "input-group",
    title: "InputGroup",
    type: "ui",
    category: "base-form",
    descEn: "Unified recessed frame combining prefix icons, technical unit addons, and inline action buttons.",
    descVi: "Khung nhập hợp nhất kết hợp icon, đơn vị đo và nút thao tác nội tuyến.",
    jsx: `<InputGroup>\n  <InputAddon>GAIN</InputAddon>\n  <InputGroupInput defaultValue="+6.0" />\n  <InputAddon>dBu</InputAddon>\n</InputGroup>`,
    render: () => (
      <InputGroup>
        <InputAddon>GAIN</InputAddon>
        <InputGroupInput defaultValue="+6.0" />
        <InputAddon>dBu</InputAddon>
      </InputGroup>
    ),
  },
  {
    slug: "form-field",
    title: "FormField · Search · Stepper",
    type: "ui",
    category: "base-form",
    descEn: "Accessible FormField wrapper with hardware code & error readout, plus SearchInput and NumberStepper.",
    descVi: "FormField chuẩn tiếp cận kèm SearchInput và NumberStepper có khấc âm thanh.",
    jsx: `<FormField label="Master Clock" code="CLK-01">\n  <SearchInput placeholder="Search..." />\n</FormField>`,
    render: () => <SearchFormFieldLive />,
  },
  {
    slug: "textarea",
    title: "Textarea",
    type: "ui",
    category: "base-form",
    descEn: "Recessed multi-line console and prompt text area with crisp Vietnamese diacritics.",
    descVi: "Ô văn bản nhiều dòng khắc chìm hiển thị dấu tiếng Việt sắc nét.",
    jsx: `<Textarea rows={3} defaultValue="Calibrate 1V/Oct tracking across bays 1-4." />`,
    render: (lang) => (
      <Textarea
        rows={3}
        defaultValue={
          lang === "vi"
            ? "Hiệu chuẩn điện áp 1V/Octave trên các mô-đun Eurorack kênh 1–4."
            : "Calibrate 1V/Oct tracking across Eurorack bays 1-4."
        }
      />
    ),
  },
  {
    slug: "label",
    title: "Label",
    type: "ui",
    category: "base-form",
    descEn: "Silkscreened faceplate label with optional etched hardware code legend.",
    descVi: "Nhãn in lụa trên mặt máy kèm mã ký hiệu kỹ thuật.",
    jsx: `<Label code="VCO-01">Oscillator Pitch</Label>`,
    render: () => (
      <div className="flex flex-col gap-2">
        <Label code="VCO-01">Oscillator Pitch</Label>
        <Label code="VCF-02">Filter Cutoff</Label>
      </div>
    ),
  },
  {
    slug: "checkbox",
    title: "Checkbox",
    type: "ui",
    category: "base-form",
    descEn: "Recessed tactile checkbox powered by @base-ui/react with crisp check mark.",
    descVi: "Hộp kiểm xúc giác trên nền @base-ui/react với phản hồi âm thanh cơ học.",
    jsx: `<Checkbox defaultChecked label="Quantize to Semitones" />`,
    render: () => (
      <div className="flex flex-wrap gap-4">
        <Checkbox defaultChecked label="Quantize" />
        <Checkbox label="Bypass Filter" />
      </div>
    ),
  },
  {
    slug: "switch",
    title: "Switch",
    type: "ui",
    category: "base-form",
    descEn: "Hardware slide switch built on @base-ui/react with illuminated indicator and mechanical clack.",
    descVi: "Công tắc gạt cơ khí trên nền @base-ui/react với đèn báo sáng và tiếng tách.",
    jsx: `<Switch defaultChecked label="Phantom +48V" />`,
    render: () => (
      <div className="flex flex-wrap gap-4">
        <Switch defaultChecked label="Phantom +48V" />
        <Switch label="Hi-Z Pad" />
      </div>
    ),
  },
  {
    slug: "radio-group",
    title: "RadioGroup",
    type: "ui",
    category: "base-form",
    descEn: "Interlocked hardware radio bank built on @base-ui/react.",
    descVi: "Cụm nút chọn đơn liên động trên nền @base-ui/react.",
    jsx: `<RadioGroup defaultValue="int" className="grid-cols-2">\n  <RadioGroupItem value="int" label="Int Clock" />\n  <RadioGroupItem value="midi" label="MIDI Sync" />\n</RadioGroup>`,
    render: () => (
      <RadioGroup defaultValue="int" className="grid-cols-2">
        <RadioGroupItem value="int" label="Int Clock" />
        <RadioGroupItem value="midi" label="MIDI Sync" />
      </RadioGroup>
    ),
  },
  {
    slug: "toggle-group",
    title: "ToggleGroup",
    type: "ui",
    category: "base-form",
    descEn: "Interlocked push-button bank for channel routing and measurement modes.",
    descVi: "Dãy nút bấm chuyển kênh liên động chuẩn thiết bị đo.",
    jsx: `<ToggleGroup defaultValue={["ch1"]}>\n  <ToggleGroupItem value="ch1">CH1</ToggleGroupItem>\n  <ToggleGroupItem value="ch2">CH2</ToggleGroupItem>\n  <ToggleGroupItem value="xy">X-Y</ToggleGroupItem>\n</ToggleGroup>`,
    render: () => (
      <ToggleGroup defaultValue={["ch1"]}>
        <ToggleGroupItem value="ch1">CH1</ToggleGroupItem>
        <ToggleGroupItem value="ch2">CH2</ToggleGroupItem>
        <ToggleGroupItem value="xy">X-Y</ToggleGroupItem>
      </ToggleGroup>
    ),
  },
  {
    slug: "select",
    title: "Select",
    type: "ui",
    category: "base-form",
    descEn: "Detented hardware dropdown selector built on @base-ui/react with technical badges.",
    descVi: "Menu chọn có khấc trên nền @base-ui/react kèm nhãn kỹ thuật.",
    jsx: `<Select defaultValue="lp24" options={[{ value: "lp24", label: "Low-Pass 24dB", badge: "MOOG" }]} />`,
    render: () => (
      <Select
        defaultValue="lp24"
        options={[
          { value: "lp24", label: "Low-Pass 24dB Ladder", badge: "MOOG" },
          { value: "bp12", label: "Band-Pass 12dB State", badge: "SVF" },
          { value: "hp18", label: "High-Pass 18dB Crisp", badge: "BESSEL" },
        ]}
      />
    ),
  },
  {
    slug: "combobox",
    title: "Combobox",
    type: "ui",
    category: "base-form",
    descEn: "Searchable hardware module selector with instant filtering and clear trigger.",
    descVi: "Hộp chọn có tìm kiếm nhanh mô-đun và nút xóa chọn.",
    jsx: `<Combobox defaultValue="osc" options={[{ value: "osc", label: "Dual VCO", badge: "12HP" }]} />`,
    render: () => (
      <Combobox
        defaultValue="osc"
        options={[
          { value: "osc", label: "Dual Analog VCO", badge: "12HP" },
          { value: "vcf", label: "State Variable Filter", badge: "8HP" },
          { value: "env", label: "Quad ADSR Envelope", badge: "10HP" },
          { value: "dsp", label: "Stereo Reverb DSP", badge: "14HP" },
        ]}
      />
    ),
  },
  {
    slug: "slider",
    title: "Slider",
    type: "ui",
    category: "base-form",
    descEn: "Calibrated linear hardware slider built on @base-ui/react with scale ticks.",
    descVi: "Thanh trượt tuyến tính chia vạch trên nền @base-ui/react.",
    jsx: `<Slider defaultValue={[68]} />`,
    render: () => <Slider defaultValue={[68]} />,
  },
  {
    slug: "otp-input",
    title: "OtpInput",
    type: "ui",
    category: "base-form",
    descEn: "6-slot precision security keypad PIN/OTP input supporting paste and arrow navigation.",
    descVi: "Ô nhập mã PIN 6 số kiểu bàn phím bảo mật hỗ trợ dán nhanh và phím mũi tên.",
    jsx: `<OtpInput length={6} defaultValue="4829" />`,
    render: () => <OtpInput length={6} defaultValue="4829" />,
  },
  {
    slug: "secret-field",
    title: "SecretField",
    type: "ui",
    category: "base-form",
    descEn: "Masked API key / token bay with reveal toggle, copy feedback, and key rotation.",
    descVi: "Khay khóa API ẩn/hiện có nút sao chép nhanh và xoay vòng mã khóa.",
    jsx: `<SecretField value="dial_live_89a4f2c7e1b09d44" onRotate={rotateKey} />`,
    render: () => <SecretFieldLive />,
  },
  {
    slug: "tag-input",
    title: "TagInput",
    type: "ui",
    category: "base-form",
    descEn: "Recessed hardware chip bank supporting Enter/comma creation and Backspace removal.",
    descVi: "Khay thẻ chip cho phép nhập bằng Enter/dấu phẩy và xóa nhanh bằng Backspace.",
    jsx: `<TagInput defaultValue={["CV-GATE", "48KHZ", "STEREO"]} />`,
    render: () => <TagInput defaultValue={["CV-GATE", "48KHZ", "STEREO"]} />,
  },
  {
    slug: "file-dropzone",
    title: "FileDropzone",
    type: "ui",
    category: "base-form",
    descEn: "Cartridge-slot drag-and-drop file loader with size validation and loaded file list.",
    descVi: "Khe nạp tệp kéo-thả như băng/đĩa kỹ thuật có kiểm tra dung lượng và danh sách tệp.",
    jsx: `<FileDropzone initialFiles={[{ id: "1", name: "patch-bank-a.syx", sizeBytes: 42800, progress: 100 }]} />`,
    render: () => (
      <FileDropzone
        initialFiles={[
          { id: "f1", name: "eurorack-bank-a.syx", sizeBytes: 42800, progress: 100 },
        ]}
      />
    ),
  },
  {
    slug: "calendar",
    title: "Calendar",
    type: "ui",
    category: "base-form",
    descEn: "Dieter Rams ET-66 inspired monthly calendar with event LED dots and EN/VI localization.",
    descVi: "Lịch tháng phong cách Braun ET-66 có đèn chấm sự kiện và hỗ trợ lịch EN/VI.",
    jsx: `<Calendar locale="vi" />`,
    render: (lang) => <Calendar locale={lang} />,
  },
  {
    slug: "date-picker",
    title: "DatePicker",
    type: "ui",
    category: "base-form",
    descEn: "Recessed date trigger paired with floating ET-66 calendar, Today shortcut, and clear control.",
    descVi: "Bộ chọn ngày khắc chìm kết hợp lịch ET-66, phím tắt Hôm nay và nút xóa.",
    jsx: `<DatePicker locale="en" defaultValue={new Date()} />`,
    render: (lang) => <DatePicker locale={lang} defaultValue={new Date()} />,
  },
  {
    slug: "animated-number",
    title: "AnimatedNumber & Countdown",
    type: "ui",
    category: "base-form",
    descEn: "Smooth mechanical tabular-nums value interpolator paired with a 4-cell OLED Countdown clock.",
    descVi: "Số cơ khí chuyển mượt tabular-nums kèm đồng hồ đếm ngược OLED 4 cụm.",
    jsx: `<AnimatedNumber value={440.5} decimals={1} suffix=" Hz" screen />\n<Countdown targetSeconds={5421} size="sm" />`,
    render: () => <AnimatedNumberLive />,
  },
  {
    slug: "announcement-bar",
    title: "AnnouncementBar",
    type: "ui",
    category: "base-form",
    descEn: "System annunciator status strip with tone LED, live countdown badge, CTA, and dismiss.",
    descVi: "Dải thông báo trạng thái hệ thống có đếm ngược, nút hành động và nút đóng.",
    jsx: `<AnnouncementBar badge="v2.4" message="118 hardware registry items live." countdownSeconds={640} ctaLabel="INSPECT" onCtaClick={inspect} />`,
    render: (lang) => <AnnouncementBarLive lang={lang} />,
  },
  {
    slug: "alert",
    title: "Alert",
    type: "ui",
    category: "base-form",
    descEn: "Instrument annunciator banner for nominal advisories, cautions, and fault states.",
    descVi: "Khung thông báo thiết bị cho trạng thái ổn định, cảnh báo và sự cố.",
    jsx: `<Alert variant="success" title="CALIBRATION NOMINAL">Within ±0.02 dB tolerance.</Alert>`,
    render: (lang) => (
      <Alert variant="success" title="CALIBRATION NOMINAL">
        {lang === "vi"
          ? "Đường truyền tín hiệu ổn định trong ngưỡng ±0.02 dB."
          : "All analog signal paths operating within ±0.02 dB tolerance."}
      </Alert>
    ),
  },
  {
    slug: "progress",
    title: "Progress",
    type: "ui",
    category: "base-form",
    descEn: "Calibrated linear or segmented LED bar gauge built on @base-ui/react.",
    descVi: "Thanh tiến trình tuyến tính hoặc chia vạch LED trên nền @base-ui/react.",
    jsx: `<Progress value={78} label="DSP LOAD" showValue segmented />`,
    render: () => <ProgressLive />,
  },
  {
    slug: "spinner",
    title: "Spinner",
    type: "ui",
    category: "base-form",
    descEn: "Precision phase-ring radar sweep loading indicator.",
    descVi: "Vòng quét radar chỉ báo trạng thái đang xử lý.",
    jsx: `<Spinner size={24} />`,
    render: () => (
      <div className="flex items-center gap-4">
        <Spinner size={18} />
        <Spinner size={24} />
        <Spinner size={32} />
      </div>
    ),
  },
  {
    slug: "skeleton",
    title: "Skeleton",
    type: "ui",
    category: "base-form",
    descEn: "Calibrated anodized loading placeholder blocks.",
    descVi: "Khối giữ chỗ đang tải theo chất liệu vỏ nhôm anodized.",
    jsx: `<Skeleton className="h-4 w-3/4" />\n<Skeleton className="h-12 w-full" />`,
    render: () => (
      <div className="flex flex-col gap-2">
        <Skeleton className="h-4 w-2/3" />
        <Skeleton className="h-10 w-full" />
      </div>
    ),
  },
  {
    slug: "avatar",
    title: "Avatar",
    type: "ui",
    category: "base-form",
    descEn: "Circular anodized bezel operator callsign avatar with online/busy/offline status LED.",
    descVi: "Ảnh đại diện viền nhôm tròn kèm đèn LED trạng thái vận hành.",
    jsx: `<Avatar fallback="DR" status="online" />\n<Avatar fallback="TE" status="busy" />`,
    render: () => (
      <div className="flex items-center gap-3">
        <Avatar fallback="TT" status="online" />
        <Avatar fallback="DR" status="busy" />
        <Avatar fallback="TE" status="offline" />
      </div>
    ),
  },
  {
    slug: "kbd",
    title: "Kbd",
    type: "ui",
    category: "base-form",
    descEn: "Sculpted mechanical keycap shortcut indicator.",
    descVi: "Phím tắt nổi kiểu phím cơ vật lý.",
    jsx: `<Kbd>⌘</Kbd> <Kbd>⇧</Kbd> <Kbd>K</Kbd>`,
    render: () => (
      <div className="flex items-center gap-1.5">
        <Kbd>⌘</Kbd>
        <Kbd>⇧</Kbd>
        <Kbd>K</Kbd>
        <Kbd>ESC</Kbd>
      </div>
    ),
  },
  {
    slug: "separator",
    title: "Separator",
    type: "ui",
    category: "base-form",
    descEn: "Etched hairline faceplate divider with optional centered section legend.",
    descVi: "Đường kẻ khắc mảnh chia khu vực mặt máy có nhãn giữa tùy chọn.",
    jsx: `<Separator label="SIGNAL CHAIN" />`,
    render: () => (
      <div className="flex flex-col gap-3">
        <Separator />
        <Separator label="SIGNAL CHAIN" />
      </div>
    ),
  },
  {
    slug: "code-block",
    title: "CodeBlock",
    type: "ui",
    category: "base-form",
    descEn: "Instrument OLED code readout with filename header and one-click copy.",
    descVi: "Khung hiển thị mã nguồn chuẩn màn hình OLED có nút sao chép nhanh.",
    jsx: `<CodeBlock filename="patch.ts" code="export const cutoff = 1280;" />`,
    render: () => (
      <CodeBlock
        filename="patch.ts"
        code={`export const patch = { vco: 440, filter: "LP24", resonance: 0.62 };`}
      />
    ),
  },
  {
    slug: "json-inspector",
    title: "JsonInspector",
    type: "ui",
    category: "base-form",
    descEn: "Collapsible OLED JSON telemetry tree viewer with syntax coloring and JSON path copy.",
    descVi: "Trình soi cây dữ liệu JSON màn hình OLED có đóng mở nhánh và sao chép đường dẫn.",
    jsx: `<JsonInspector title="SYNTH STATE" data={{ clock: 120, bus: { v: 12.04 } }} />`,
    render: () => (
      <JsonInspector
        title="SYNTH TELEMETRY"
        data={{
          model: "DL-01",
          clockBpm: 124,
          calibrated: true,
          rails: { vPos: 12.04, vNeg: -11.98 },
        }}
      />
    ),
  },
  {
    slug: "table",
    title: "Table",
    type: "ui",
    category: "base-form",
    descEn: "Precision specification data table with tabular numeric columns.",
    descVi: "Bảng thông số kỹ thuật căn thẳng cột số tabular.",
    jsx: `<Table>...</Table>`,
    render: () => (
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>CH</TableHead>
            <TableHead>SOURCE</TableHead>
            <TableHead className="text-right">LEVEL</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          <TableRow>
            <TableCell className="font-mono font-semibold">01</TableCell>
            <TableCell>VCO Saw</TableCell>
            <TableCell className="dial-tabular text-right font-mono">-3.2 dB</TableCell>
          </TableRow>
          <TableRow>
            <TableCell className="font-mono font-semibold">02</TableCell>
            <TableCell>Sub Sine</TableCell>
            <TableCell className="dial-tabular text-right font-mono">-6.0 dB</TableCell>
          </TableRow>
        </TableBody>
      </Table>
    ),
  },
  {
    slug: "layout-primitives",
    title: "AspectRatio & EmptyState",
    type: "ui",
    category: "base-form",
    descEn: "Calibrated AspectRatio frame and EmptyState diagnostic placeholder bay.",
    descVi: "Khung tỷ lệ AspectRatio và trạng thái trống EmptyState chuẩn khay đo.",
    jsx: `<EmptyState code="BAY-04" title="No Patch Loaded" />`,
    render: (lang) => (
      <div className="flex flex-col gap-2.5">
        <AspectRatio ratio={16 / 5} className="dial-screen flex items-center justify-center text-xs">
          16:5 CALIBRATED VIEWPORT
        </AspectRatio>
        <EmptyState
          code="BAY-04"
          title={lang === "vi" ? "Chưa nạp mô-đun" : "No Module Mounted"}
          description={
            lang === "vi"
              ? "Chọn một khối phần cứng từ thanh tìm kiếm để gắn vào rack."
              : "Insert a module or patch preset into this rack slot."
          }
        />
      </div>
    ),
  },
];
