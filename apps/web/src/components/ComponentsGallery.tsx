import * as React from "react";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
  Alert,
  AnnunciatorPanel,
  Avatar,
  Badge,
  Button,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  Checkbox,
  CodeBlock,
  DetentFader,
  DialPad,
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  EncoderBank,
  Input,
  Kbd,
  Label,
  LedIndicator,
  OscilloscopeCanvas,
  PatchCableBoard,
  Progress,
  RadioGroup,
  RadioGroupItem,
  RotaryKnob,
  Select,
  Separator,
  SevenSegmentDisplay,
  Slider,
  SpectrumAnalyzer,
  Spinner,
  StepSequencer,
  Switch,
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
  ToggleGroup,
  ToggleGroupItem,
  ToggleGuardSwitch,
  VuMeter,
  useDialToast,
  type EncoderParam,
  type PatchConnection,
  type PatchPort,
} from "dial-ui";
import { DIAL_ICONS, DIAL_ICON_NAMES, SearchIcon } from "dial-ui/icons";
import type { CopyDict, Lang } from "../i18n";

const DEMO_PORTS: PatchPort[] = [
  { id: "vco-out", label: "OUT", module: "VCO", kind: "out", x: 16, y: 32 },
  { id: "lfo-out", label: "CV", module: "LFO", kind: "out", x: 16, y: 74 },
  { id: "vcf-in", label: "IN", module: "VCF", kind: "in", x: 50, y: 32 },
  { id: "vcf-out", label: "OUT", module: "VCF", kind: "out", x: 50, y: 74 },
  { id: "vca-in", label: "IN", module: "OUT", kind: "in", x: 84, y: 50 },
];

export function ComponentsGallery({
  copy,
  lang,
}: {
  copy: CopyDict["components"];
  lang: Lang;
}) {
  const { notify } = useDialToast();
  const [knobA, setKnobA] = React.useState(62);
  const [faderA, setFaderA] = React.useState(70);
  const [faderB, setFaderB] = React.useState(52);
  const [guardOn, setGuardOn] = React.useState(false);
  const [padVal, setPadVal] = React.useState("440.0");
  const [iconQuery, setIconQuery] = React.useState("");
  const [connections, setConnections] = React.useState<PatchConnection[]>([
    { id: "vco-out->vcf-in", from: "vco-out", to: "vcf-in", color: "#f2541b" },
    { id: "vcf-out->vca-in", from: "vcf-out", to: "vca-in", color: "#22d3ee" },
  ]);
  const [encoders, setEncoders] = React.useState<EncoderParam[]>([
    { id: "drive", label: "DRIVE", value: 42, min: 0, max: 100, unit: "%", color: "accent" },
    { id: "tone", label: "TONE", value: 68, min: 0, max: 100, unit: "%", color: "accent-2" },
    { id: "mix", label: "WET", value: 35, min: 0, max: 100, unit: "%", color: "accent-3" },
    { id: "out", label: "OUT", value: 84, min: 0, max: 100, unit: "%", color: "accent-4" },
  ]);

  const filteredIcons = React.useMemo(() => {
    const q = iconQuery.trim().toLowerCase();
    if (!q) return DIAL_ICON_NAMES;
    return DIAL_ICON_NAMES.filter((name) => name.toLowerCase().includes(q));
  }, [iconQuery]);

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

      <Tabs defaultValue="hardware">
        <TabsList>
          <TabsTrigger value="hardware">{copy.tabHardware}</TabsTrigger>
          <TabsTrigger value="base">{copy.tabBase}</TabsTrigger>
          <TabsTrigger value="icons">{copy.tabIcons}</TabsTrigger>
        </TabsList>

        {/* HARDWARE BLOCKS TAB */}
        <TabsContent value="hardware">
          <div className="grid gap-5 lg:grid-cols-12">
            <Card screws className="lg:col-span-6">
              <CardHeader>
                <CardTitle>RotaryKnob · DetentFader · VuMeter</CardTitle>
                <CardDescription>
                  {lang === "vi"
                    ? "Kéo dọc, cuộn chuột, hoặc nhấn phím mũi tên (giữ Shift để chỉnh tinh)."
                    : "Drag vertically, scroll wheel, or use arrow keys (hold Shift for fine precision)."}
                </CardDescription>
              </CardHeader>
              <CardContent className="flex flex-col gap-5">
                <div className="flex flex-wrap items-center justify-around gap-4">
                  <RotaryKnob label="CUTOFF" value={knobA} onValueChange={setKnobA} unit="%" size="lg" />
                  <RotaryKnob label="DETENT" defaultValue={50} detents={7} color="accent-2" unit="%" />
                  <DetentFader label="CH 1" value={faderA} onValueChange={setFaderA} detentValue={70} height={128} unit="%" />
                  <DetentFader label="CH 2" value={faderB} onValueChange={setFaderB} color="accent-3" height={128} unit="%" />
                </div>
                <div className="grid gap-3 sm:grid-cols-2">
                  <VuMeter value={knobA} mode="analog" label="ANALOG COIL" />
                  <VuMeter value={faderA} rightValue={faderB} mode="led" label="PEAK HOLD LED" />
                </div>
              </CardContent>
            </Card>

            <Card grille className="lg:col-span-6">
              <CardHeader>
                <CardTitle>ToggleGuardSwitch · SevenSegment · Annunciator</CardTitle>
                <CardDescription>
                  {lang === "vi"
                    ? "Công tắc an toàn hai bước chuẩn buồng lái và đồng hồ LED 7 đoạn."
                    : "Two-step guarded safety actuation paired with crisp SVG 7-segment readouts."}
                </CardDescription>
              </CardHeader>
              <CardContent className="flex flex-col gap-4">
                <div className="flex flex-wrap items-center justify-around gap-4">
                  <ToggleGuardSwitch
                    label="DEPLOY ARM"
                    checked={guardOn}
                    onCheckedChange={setGuardOn}
                  />
                  <div className="flex flex-col gap-3">
                    <SevenSegmentDisplay value={padVal} label="FREQUENCY" unit="Hz" color="phosphor" />
                    <SevenSegmentDisplay value="04:28" label="ELAPSED" color="amber" size="sm" />
                  </div>
                </div>
                <AnnunciatorPanel
                  items={[
                    { id: "pwr", label: "BUS PWR", state: "nominal" },
                    { id: "sync", label: "PLL LOCK", state: "nominal" },
                    { id: "arm", label: "ARMED", state: guardOn ? "warning" : "off" },
                    { id: "cal", label: "CAL DUE", state: "caution" },
                    { id: "net", label: "TELEM RX", state: "info" },
                    { id: "flt", label: "TEMP OK", state: "nominal" },
                  ]}
                />
              </CardContent>
            </Card>

            <Card className="lg:col-span-7">
              <CardHeader>
                <CardTitle>PatchCableBoard · OscilloscopeCanvas</CardTitle>
                <CardDescription>
                  {lang === "vi"
                    ? "Nhấn hai jack OUT ↔ IN để cắm dây võng catenary, nhấn vào dây để rút."
                    : "Click any OUT ↔ IN jack pair to patch hanging catenary cables; click any cable to unplug."}
                </CardDescription>
              </CardHeader>
              <CardContent className="flex flex-col gap-4">
                <PatchCableBoard
                  ports={DEMO_PORTS}
                  connections={connections}
                  onConnectionsChange={setConnections}
                  height={190}
                />
                <OscilloscopeCanvas
                  waveform={connections.length >= 2 ? "fm" : "sine"}
                  frequency={2 + connections.length * 0.6}
                  amplitude={knobA / 100}
                  modulation={faderB / 100}
                  height={150}
                />
              </CardContent>
            </Card>

            <div className="flex flex-col gap-5 lg:col-span-5">
              <EncoderBank
                params={encoders}
                onParamChange={(id, val) =>
                  setEncoders((prev) => prev.map((p) => (p.id === id ? { ...p, value: val } : p)))
                }
              />
              <DialPad
                value={padVal}
                onChange={setPadVal}
                onSubmit={(val) =>
                  notify({
                    title: "FREQUENCY LOCKED",
                    description: `Oscillator tuned to ${val} Hz`,
                    tone: "success",
                  })
                }
              />
            </div>

            <div className="grid gap-5 lg:col-span-12 lg:grid-cols-2">
              <StepSequencer bpm={118} />
              <SpectrumAnalyzer energy={Math.max(0.35, knobA / 100)} tilt={faderA / 100} />
            </div>
          </div>
        </TabsContent>

        {/* BASE UI PRIMITIVES TAB */}
        <TabsContent value="base">
          <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            <Card>
              <CardHeader>
                <CardTitle>Buttons & Badges</CardTitle>
              </CardHeader>
              <CardContent className="flex flex-col gap-4">
                <div className="flex flex-wrap gap-2">
                  <Button variant="primary" led="active">Primary</Button>
                  <Button variant="secondary">Secondary</Button>
                  <Button variant="hardware">Hardware</Button>
                  <Button variant="recessed">Recessed</Button>
                  <Button variant="danger">E-Stop</Button>
                </div>
                <Separator label="STATUS LEGENDS" />
                <div className="flex flex-wrap gap-2">
                  <Badge variant="default">CH-01</Badge>
                  <Badge variant="accent" dot>ACTIVE</Badge>
                  <Badge variant="success" dot>NOMINAL</Badge>
                  <Badge variant="warning">CAUTION</Badge>
                  <Badge variant="danger">FAULT</Badge>
                </div>
                <div className="flex items-center gap-3 pt-1">
                  <LedIndicator on color="green" label="RUN" size="sm" />
                  <LedIndicator on color="amber" pulse label="TX" size="sm" />
                  <Spinner size={18} />
                  <Kbd>⇧</Kbd>
                  <Kbd>K</Kbd>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Inputs · Select · Controls</CardTitle>
              </CardHeader>
              <CardContent className="flex flex-col gap-3.5">
                <div className="flex flex-col gap-1.5">
                  <Label code="IN-01" htmlFor="demo-freq">
                    {lang === "vi" ? "Tần số mẫu" : "Sample Frequency"}
                  </Label>
                  <Input id="demo-freq" prefixLabel="CH1" unit="Hz" defaultValue="440.00" />
                </div>
                <div className="flex flex-col gap-1.5">
                  <Label code="SEL-02">{lang === "vi" ? "Bộ lọc đầu ra" : "Output Filter"}</Label>
                  <Select
                    defaultValue="lp24"
                    options={[
                      { value: "lp24", label: "Low-Pass 24dB Ladder", badge: "MOOG" },
                      { value: "bp12", label: "Band-Pass 12dB State", badge: "SVF" },
                      { value: "hp18", label: "High-Pass 18dB Crisp", badge: "BESSEL" },
                    ]}
                  />
                </div>
                <Slider defaultValue={[64]} />
                <div className="flex flex-wrap items-center gap-4 pt-1">
                  <Switch defaultChecked label={lang === "vi" ? "Âm thanh" : "Audio"} />
                  <Checkbox defaultChecked label="Quantize" />
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Radio · ToggleGroup · Dialog · Toast</CardTitle>
              </CardHeader>
              <CardContent className="flex flex-col gap-4">
                <RadioGroup defaultValue="internal" className="grid-cols-2">
                  <RadioGroupItem value="internal" label="Int Clock" />
                  <RadioGroupItem value="midi" label="MIDI Sync" />
                </RadioGroup>
                <ToggleGroup defaultValue={["ch1"]}>
                  <ToggleGroupItem value="ch1">CH1</ToggleGroupItem>
                  <ToggleGroupItem value="ch2">CH2</ToggleGroupItem>
                  <ToggleGroupItem value="xy">X-Y</ToggleGroupItem>
                </ToggleGroup>
                <div className="flex flex-wrap gap-2">
                  <Dialog>
                    <DialogTrigger
                      render={<Button variant="hardware" size="sm" />}
                    >
                      {lang === "vi" ? "Mở Hộp thoại" : "Open Dialog"}
                    </DialogTrigger>
                    <DialogContent>
                      <DialogHeader>
                        <DialogTitle>
                          {lang === "vi" ? "Hiệu chuẩn thiết bị" : "Instrument Calibration"}
                        </DialogTitle>
                        <DialogDescription>
                          {lang === "vi"
                            ? "Xác nhận cân chỉnh điện áp tham chiếu 1V/Octave trên tất cả các kênh Eurorack."
                            : "Confirm 1V/Octave pitch calibration across all active Eurorack channels."}
                        </DialogDescription>
                      </DialogHeader>
                      <Progress value={84} label="CALIBRATION DRIFT" showValue segmented />
                      <DialogFooter>
                        <Button variant="primary" size="sm">
                          {lang === "vi" ? "Lưu cấu hình" : "Save Profile"}
                        </Button>
                      </DialogFooter>
                    </DialogContent>
                  </Dialog>
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={() =>
                      notify({
                        title: lang === "vi" ? "ĐÃ GHI TELEMETRY" : "TELEMETRY COMMITTED",
                        description:
                          lang === "vi"
                            ? "Gói dữ liệu đã đồng bộ an toàn lúc 48kHz."
                            : "Snapshot synchronized cleanly at 48kHz.",
                        tone: "info",
                      })
                    }
                  >
                    {lang === "vi" ? "Bắn Toast" : "Trigger Toast"}
                  </Button>
                </div>
                <div className="flex items-center gap-3">
                  <Avatar fallback="TT" status="online" />
                  <Avatar fallback="DR" status="busy" />
                  <Avatar fallback="TE" status="offline" />
                </div>
              </CardContent>
            </Card>

            <div className="flex flex-col gap-4 md:col-span-2 lg:col-span-3 lg:grid lg:grid-cols-2">
              <div className="flex flex-col gap-3">
                <Alert variant="success" title="CALIBRATION NOMINAL">
                  {lang === "vi"
                    ? "Tất cả cảm biến và đường truyền âm thanh hoạt động ổn định trong ngưỡng ±0.02 dB."
                    : "All sensors and analog signal paths operating within ±0.02 dB tolerance."}
                </Alert>
                <Accordion defaultValue={["spec"]}>
                  <AccordionItem value="spec">
                    <AccordionTrigger>
                      {lang === "vi" ? "Thông số vật lý & tiếp cận (ARIA)" : "Tactile Physics & Accessibility Spec"}
                    </AccordionTrigger>
                    <AccordionContent>
                      {lang === "vi"
                        ? "Mọi núm xoay và thanh trượt hỗ trợ đầy đủ bàn phím (Arrow, PageUp/Down, Home/End), thuộc tính aria-valuetext và giảm chuyển động."
                        : "Every rotary knob and fader implements ARIA slider semantics, keyboard navigation (Arrow, PageUp/Down, Home/End), and prefers-reduced-motion."}
                    </AccordionContent>
                  </AccordionItem>
                  <AccordionItem value="audio">
                    <AccordionTrigger>
                      {lang === "vi" ? "Tổng hợp âm thanh Web Audio không cần file" : "Zero-Asset Web Audio Synthesis"}
                    </AccordionTrigger>
                    <AccordionContent>
                      {lang === "vi"
                        ? "Tiếng tách cơ khí được tổng hợp bằng white-noise lọc bandpass kết hợp sóng sine tần thấp — 0 byte MP3/WAV."
                        : "Mechanical detents are synthesized in real time using bandpass-filtered noise transients plus damped low-frequency body thunks — zero MP3/WAV files."}
                    </AccordionContent>
                  </AccordionItem>
                </Accordion>
              </div>
              <CodeBlock
                filename="install-and-use.tsx"
                code={`import { DialProvider, RotaryKnob, ToggleGuardSwitch } from "dial-ui";
import "dial-ui/styles.css";

export function SynthRack() {
  return (
    <DialProvider defaultTheme="eurorack" defaultMode="dark" defaultSound>
      <RotaryKnob label="CUTOFF" defaultValue={64} detents={11} unit="%" />
      <ToggleGuardSwitch label="MASTER ARM" />
    </DialProvider>
  );
}`}
              />
            </div>
          </div>
        </TabsContent>

        {/* TECHNICAL VECTOR ICONS TAB */}
        <TabsContent value="icons">
          <div className="flex flex-col gap-4">
            <div className="relative max-w-md">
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
                      notify({ title: "COPIED ICON JSX", description: `<${name} size={18} />`, tone: "info" });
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
                <span>{lang === "vi" ? "Không tìm thấy icon phù hợp." : "No matching technical icons found."}</span>
              </div>
            )}
          </div>
        </TabsContent>
      </Tabs>
    </section>
  );
}
