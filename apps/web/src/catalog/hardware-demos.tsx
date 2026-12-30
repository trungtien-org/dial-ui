import * as React from "react";
import {
  AnnunciatorPanel,
  ChannelStrip,
  DetentFader,
  DialPad,
  EncoderBank,
  FieldRecorder,
  HardwareRack,
  LedIndicator,
  ModulationMatrix,
  OscilloscopeCanvas,
  PatchCableBoard,
  RotaryKnob,
  SevenSegmentDisplay,
  SpectrumAnalyzer,
  StepSequencer,
  ThemeConsole,
  ToggleGuardSwitch,
  TransportBar,
  VuMeter,
  XYPad,
  type EncoderParam,
  type PatchConnection,
  type PatchPort,
  type XYPoint,
} from "dial-ui";
import type { ShowcaseEntry } from "./types";

const DEMO_PORTS: PatchPort[] = [
  { id: "vco-out", label: "OUT", module: "VCO", kind: "out", x: 16, y: 32 },
  { id: "lfo-out", label: "CV", module: "LFO", kind: "out", x: 16, y: 74 },
  { id: "vcf-in", label: "IN", module: "VCF", kind: "in", x: 50, y: 32 },
  { id: "vcf-out", label: "OUT", module: "VCF", kind: "out", x: 50, y: 74 },
  { id: "vca-in", label: "IN", module: "OUT", kind: "in", x: 84, y: 50 },
];

function RotaryKnobLive() {
  const [cutoff, setCutoff] = React.useState(64);
  const [res, setRes] = React.useState(50);
  return (
    <div className="flex flex-wrap items-center justify-around gap-4 py-1">
      <RotaryKnob label="CUTOFF" value={cutoff} onValueChange={setCutoff} unit="%" size="lg" />
      <RotaryKnob label="DETENT" value={res} onValueChange={setRes} detents={7} color="accent-2" unit="%" />
    </div>
  );
}

function DetentFaderLive() {
  const [a, setA] = React.useState(70);
  const [b, setB] = React.useState(48);
  return (
    <div className="flex items-center justify-around gap-4 py-1">
      <DetentFader label="CH 1" value={a} onValueChange={setA} detentValue={70} height={116} unit="%" />
      <DetentFader label="CH 2" value={b} onValueChange={setB} color="accent-3" height={116} unit="%" />
    </div>
  );
}

function ToggleGuardLive() {
  const [armed, setArmed] = React.useState(false);
  return (
    <div className="flex items-center justify-center py-2">
      <ToggleGuardSwitch label="MASTER ARM" checked={armed} onCheckedChange={setArmed} />
    </div>
  );
}

function PatchBoardLive() {
  const [conns, setConns] = React.useState<PatchConnection[]>([
    { id: "vco-out->vcf-in", from: "vco-out", to: "vcf-in", color: "#f2541b" },
    { id: "vcf-out->vca-in", from: "vcf-out", to: "vca-in", color: "#22d3ee" },
  ]);
  return (
    <PatchCableBoard ports={DEMO_PORTS} connections={conns} onConnectionsChange={setConns} height={176} />
  );
}

function EncoderBankLive() {
  const [params, setParams] = React.useState<EncoderParam[]>([
    { id: "drive", label: "DRIVE", value: 42, min: 0, max: 100, unit: "%", color: "accent" },
    { id: "tone", label: "TONE", value: 68, min: 0, max: 100, unit: "%", color: "accent-2" },
    { id: "wet", label: "WET", value: 35, min: 0, max: 100, unit: "%", color: "accent-3" },
    { id: "out", label: "OUT", value: 84, min: 0, max: 100, unit: "%", color: "accent-4" },
  ]);
  return (
    <EncoderBank
      params={params}
      onParamChange={(id, val) =>
        setParams((prev) => prev.map((p) => (p.id === id ? { ...p, value: val } : p)))
      }
    />
  );
}

function DialPadLive() {
  const [val, setVal] = React.useState("440.0");
  const [locked, setLocked] = React.useState<string | null>(null);
  return (
    <div className="flex flex-col gap-2">
      <DialPad value={val} onChange={setVal} onSubmit={(v) => setLocked(v)} />
      {locked && (
        <div role="status" className="dial-recessed px-2.5 py-1 font-mono text-xs text-[var(--dial-fg)]">
          LOCKED CARRIER: {locked} Hz
        </div>
      )}
    </div>
  );
}

function XYPadLive() {
  const [pt, setPt] = React.useState<XYPoint>({ x: 62, y: 48 });
  return <XYPad value={pt} onValueChange={setPt} xLabel="CUTOFF" yLabel="RESO" />;
}

function VuMeterLive() {
  const [lvl, setLvl] = React.useState(68);
  return (
    <div className="flex flex-col gap-3">
      <div className="grid gap-3 sm:grid-cols-2">
        <VuMeter value={lvl} mode="analog" label="ANALOG COIL" />
        <VuMeter value={lvl} rightValue={Math.max(0, lvl - 10)} mode="led" label="PEAK HOLD LED" />
      </div>
      <div className="flex items-center gap-3">
        <label htmlFor="vu-demo-level" className="dial-etched shrink-0">
          SIGNAL
        </label>
        <input
          id="vu-demo-level"
          type="range"
          min={0}
          max={100}
          value={lvl}
          onChange={(e) => setLvl(Number(e.target.value))}
          className="dial-focus-ring flex-1 accent-[var(--dial-accent)]"
        />
        <span className="dial-tabular w-10 text-right font-mono text-xs font-bold">{lvl}%</span>
      </div>
    </div>
  );
}

function OscilloscopeLive() {
  const [wave, setWave] = React.useState<"sine" | "fm" | "sawtooth" | "lissajous">("fm");
  const [freq, setFreq] = React.useState(2.8);
  const [frozen, setFrozen] = React.useState(false);
  return (
    <div className="flex flex-col gap-2.5">
      <OscilloscopeCanvas
        waveform={wave}
        frequency={freq}
        amplitude={0.82}
        modulation={0.45}
        frozen={frozen}
        height={150}
      />
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="dial-recessed inline-flex gap-1 p-0.5">
          {(["sine", "fm", "sawtooth", "lissajous"] as const).map((w) => (
            <button
              key={w}
              type="button"
              onClick={() => setWave(w)}
              className={`dial-focus-ring cursor-pointer rounded-[var(--dial-radius-sm)] px-2 py-0.5 font-mono text-[11px] font-semibold uppercase ${
                wave === w
                  ? "bg-[var(--dial-accent)] text-[var(--dial-accent-fg)]"
                  : "text-[var(--dial-muted)]"
              }`}
            >
              {w === "sawtooth" ? "SAW" : w === "lissajous" ? "X-Y" : w}
            </button>
          ))}
        </div>
        <div className="flex items-center gap-2">
          <input
            aria-label="Oscilloscope frequency"
            type="range"
            min={1}
            max={6}
            step={0.2}
            value={freq}
            onChange={(e) => setFreq(Number(e.target.value))}
            className="w-24 accent-[var(--dial-accent)]"
          />
          <button
            type="button"
            aria-pressed={frozen}
            onClick={() => setFrozen((f) => !f)}
            className="dial-focus-ring cursor-pointer rounded-[var(--dial-radius-sm)] border border-[var(--dial-border-strong)] bg-[var(--dial-surface-elevated)] px-2 py-0.5 font-mono text-[11px] font-semibold"
          >
            {frozen ? "RESUME" : "HOLD"}
          </button>
        </div>
      </div>
    </div>
  );
}

function SpectrumLive() {
  const [energy, setEnergy] = React.useState(0.72);
  const [tilt, setTilt] = React.useState(0.55);
  return (
    <div className="flex flex-col gap-2.5">
      <SpectrumAnalyzer energy={energy} tilt={tilt} />
      <div className="flex flex-wrap items-center gap-4 text-xs">
        <label className="flex flex-1 items-center gap-2 font-mono text-[11px] text-[var(--dial-muted)]">
          ENERGY
          <input
            type="range"
            min={0.1}
            max={1}
            step={0.05}
            value={energy}
            onChange={(e) => setEnergy(Number(e.target.value))}
            className="flex-1 accent-[var(--dial-accent)]"
          />
        </label>
        <label className="flex flex-1 items-center gap-2 font-mono text-[11px] text-[var(--dial-muted)]">
          TILT
          <input
            type="range"
            min={0.1}
            max={1}
            step={0.05}
            value={tilt}
            onChange={(e) => setTilt(Number(e.target.value))}
            className="flex-1 accent-[var(--dial-accent-2)]"
          />
        </label>
      </div>
    </div>
  );
}

function ChannelStripLive() {
  const [levels, setLevels] = React.useState([78, 66]);
  const [muted, setMuted] = React.useState([false, false]);
  const [solo, setSolo] = React.useState([false, false]);
  const anySolo = solo.some(Boolean);
  const eff = levels.map((v, i) => (muted[i] || (anySolo && !solo[i]) ? 0 : v));
  const activeCount = eff.filter((v) => v > 0).length;
  const master = activeCount === 0 ? 0 : Math.round(eff.reduce((a, b) => a + b, 0) / (anySolo ? activeCount : 2));

  return (
    <div className="flex flex-col gap-3">
      <div className="grid grid-cols-2 gap-3">
        <ChannelStrip
          name="SYNTH"
          channelNumber="01"
          level={levels[0]}
          muted={muted[0]}
          solo={solo[0]}
          meterLevel={Math.round(eff[0] * 0.9)}
          color="accent"
          onLevelChange={(v) => setLevels((p) => [v, p[1]])}
          onMutedChange={(m) => setMuted((p) => [m, p[1]])}
          onSoloChange={(s) => setSolo((p) => [s, p[1]])}
        />
        <ChannelStrip
          name="DRUMS"
          channelNumber="02"
          level={levels[1]}
          muted={muted[1]}
          solo={solo[1]}
          meterLevel={Math.round(eff[1] * 0.9)}
          color="accent-2"
          onLevelChange={(v) => setLevels((p) => [p[0], v])}
          onMutedChange={(m) => setMuted((p) => [p[0], m])}
          onSoloChange={(s) => setSolo((p) => [p[0], s])}
        />
      </div>
      <div role="status" className="dial-recessed flex items-center justify-between px-3 py-1.5 font-mono text-xs">
        <span className="text-[var(--dial-muted)]">
          {anySolo ? "MIX BUS (SOLO ISOLATED)" : "MIX BUS OUTPUT"}
        </span>
        <span className="dial-tabular font-bold text-[var(--dial-fg)]">{master}%</span>
      </div>
    </div>
  );
}

export const HARDWARE_DEMOS: ShowcaseEntry[] = [
  {
    slug: "rotary-knob",
    title: "RotaryKnob",
    type: "block",
    category: "hardware",
    descEn: "Machined rotary encoder supporting vertical drag, mouse wheel, Shift fine-tune, detents, ARIA slider & Web Audio.",
    descVi: "Núm xoay cơ khí hỗ trợ kéo dọc, cuộn chuột, giữ Shift chỉnh tinh, khấc detent và âm thanh Web Audio.",
    jsx: `<RotaryKnob label="CUTOFF" defaultValue={64} detents={11} unit="%" />`,
    render: () => <RotaryKnobLive />,
  },
  {
    slug: "detent-fader",
    title: "DetentFader",
    type: "block",
    category: "hardware",
    descEn: "Studio console linear fader with grooved metallic cap, magnetic center detent snap, and calibrated scale.",
    descVi: "Thanh trượt fader bàn trộn có nắp kim loại rãnh và lực hít điểm giữa.",
    jsx: `<DetentFader label="CH 1" defaultValue={70} detentValue={70} unit="%" />`,
    render: () => <DetentFaderLive />,
  },
  {
    slug: "toggle-guard-switch",
    title: "ToggleGuardSwitch",
    type: "block",
    category: "hardware",
    descEn: "Avionics two-step safety guard flip cover paired with heavy bat-handle actuation and metallic clack audio.",
    descVi: "Công tắc an toàn buồng lái hai bước lật nắp bảo vệ kèm tiếng tách kim loại.",
    jsx: `<ToggleGuardSwitch label="MASTER ARM" />`,
    render: () => <ToggleGuardLive />,
  },
  {
    slug: "vu-meter",
    title: "VuMeter",
    type: "block",
    category: "hardware",
    descEn: "Spring-damper moving-coil analog VU needle AND stereo peak-hold LED bar meter.",
    descVi: "Đồng hồ kim lò xo analog VU kết hợp thanh LED stereo giữ đỉnh peak-hold.",
    jsx: `<VuMeter value={68} mode="analog" label="COIL" />\n<VuMeter value={74} rightValue={62} mode="led" label="PEAK" />`,
    render: () => <VuMeterLive />,
  },
  {
    slug: "seven-segment-display",
    title: "SevenSegmentDisplay",
    type: "block",
    category: "hardware",
    descEn: "Luminous crisp geometric SVG 7-segment instrument readout with phosphor, amber, or accent glow.",
    descVi: "Đồng hồ LED 7 đoạn SVG vector sắc nét với tông phosphor, hổ phách hoặc accent.",
    jsx: `<SevenSegmentDisplay value="440.0" label="FREQUENCY" unit="Hz" color="phosphor" />`,
    render: () => (
      <div className="flex flex-wrap items-center gap-3">
        <SevenSegmentDisplay value="440.0" label="FREQUENCY" unit="Hz" color="phosphor" />
        <SevenSegmentDisplay value="04:28" label="ELAPSED" color="amber" size="sm" />
      </div>
    ),
  },
  {
    slug: "led-indicator",
    title: "LedIndicator",
    type: "block",
    category: "hardware",
    descEn: "Recessed anodized bezel LED status lamp with diffuse radial glow and pulse mode.",
    descVi: "Đèn báo LED lắp âm viền nhôm có quầng sáng mịn và chế độ nhấp nháy.",
    jsx: `<LedIndicator on color="green" label="RUN" />\n<LedIndicator on color="amber" pulse label="TX" />`,
    render: () => (
      <div className="flex flex-wrap items-center gap-4 py-2">
        <LedIndicator on color="green" label="NOMINAL" />
        <LedIndicator on color="amber" pulse label="TX BUS" />
        <LedIndicator on color="red" label="CLIP" />
        <LedIndicator on={false} color="cyan" label="STANDBY" />
      </div>
    ),
  },
  {
    slug: "annunciator-panel",
    title: "AnnunciatorPanel",
    type: "block",
    category: "hardware",
    descEn: "Avionics backlit warning, caution, and nominal status annunciator matrix with working Lamp Test.",
    descVi: "Bảng đèn cảnh báo buồng lái đa trạng thái tích hợp nút Lamp Test kiểm tra bóng.",
    jsx: `<AnnunciatorPanel items={[{ id: "pwr", label: "BUS PWR", state: "nominal" }]} />`,
    render: () => (
      <AnnunciatorPanel
        items={[
          { id: "pwr", label: "BUS PWR", state: "nominal" },
          { id: "sync", label: "PLL LOCK", state: "nominal" },
          { id: "cal", label: "CAL DUE", state: "caution" },
          { id: "arm", label: "ARMED", state: "warning" },
          { id: "rx", label: "TELEM RX", state: "info" },
          { id: "ok", label: "TEMP OK", state: "nominal" },
        ]}
      />
    ),
  },
  {
    slug: "oscilloscope-canvas",
    title: "OscilloscopeCanvas",
    type: "block",
    category: "hardware",
    descEn: "Tektronix-inspired HiDPI smooth vector CRT waveform scope with 10×8 graticule, FM, and Lissajous XY.",
    descVi: "Máy đo sóng CRT vector HiDPI mượt chuẩn Tektronix hỗ trợ FM và chế độ XY Lissajous.",
    jsx: `<OscilloscopeCanvas waveform="fm" frequency={2.8} amplitude={0.82} modulation={0.45} height={150} />`,
    render: () => <OscilloscopeLive />,
  },
  {
    slug: "patch-cable-board",
    title: "PatchCableBoard",
    type: "block",
    category: "hardware",
    wide: true,
    descEn: "Interactive Eurorack 3.5mm modular patch bay with hanging catenary cable physics and jack audio.",
    descVi: "Bảng cắm dây 3.5mm Eurorack tương tác với đường dây võng catenary và tiếng cắm jack.",
    jsx: `<PatchCableBoard ports={ports} connections={connections} onConnectionsChange={setConnections} />`,
    render: () => <PatchBoardLive />,
  },
  {
    slug: "encoder-bank",
    title: "EncoderBank",
    type: "block",
    category: "hardware",
    descEn: "Teenage Engineering Field-inspired 4 color-coded rotary encoders paired with flush OLED readout.",
    descVi: "Cụm 4 núm xoay mã màu phong cách OP-1 Field kết hợp màn hình OLED chìm.",
    jsx: `<EncoderBank params={params} onParamChange={updateParam} />`,
    render: () => <EncoderBankLive />,
  },
  {
    slug: "dial-pad",
    title: "DialPad",
    type: "block",
    category: "hardware",
    descEn: "Dieter Rams ET-66 inspired color-coded convex precision numeric & frequency keypad.",
    descVi: "Bàn phím số nút lồi phối màu chuẩn Braun ET-66 cho nhập tần số chính xác.",
    jsx: `<DialPad value="440.0" onChange={setVal} />`,
    render: () => <DialPadLive />,
  },
  {
    slug: "step-sequencer",
    title: "StepSequencer",
    type: "block",
    category: "hardware",
    wide: true,
    descEn: "Interactive 16-step Eurorack synthesizer sequencer with real procedural Web Audio synth playback.",
    descVi: "Máy chạy nhịp 16 bước Eurorack phát âm thanh synth Web Audio trực tiếp.",
    jsx: `<StepSequencer bpm={118} />`,
    render: () => <StepSequencer bpm={118} />,
  },
  {
    slug: "spectrum-analyzer",
    title: "SpectrumAnalyzer",
    type: "block",
    category: "hardware",
    descEn: "Real-time multi-band calibrated audio frequency spectrum analyzer with peak hold markers.",
    descVi: "Máy phân tích phổ tần số đa băng tần theo thời gian thực có vạch giữ đỉnh.",
    jsx: `<SpectrumAnalyzer energy={0.72} tilt={0.55} />`,
    render: () => <SpectrumLive />,
  },
  {
    slug: "hardware-rack",
    title: "HardwareRack",
    type: "block",
    category: "hardware",
    descEn: "3U Eurorack & industrial instrument enclosure with anodized rails, corner hex screws, and status badge.",
    descVi: "Khung tủ máy 3U Eurorack có thanh ray nhôm, vít lục giác góc và chỉ báo trạng thái.",
    jsx: `<HardwareRack title="MASTER BUS" modelCode="3U-84HP" status="LOCKED">...</HardwareRack>`,
    render: () => (
      <HardwareRack title="MASTER BUS" modelCode="3U-84HP" status="LOCKED">
        <div className="dial-screen p-3 text-xs">
          RACK POWER: +12V / -12V NOMINAL · 84 HP ALLOCATED
        </div>
      </HardwareRack>
    ),
  },
  {
    slug: "field-recorder",
    title: "FieldRecorder",
    type: "block",
    category: "hardware",
    wide: true,
    descEn: "Portable TP-7 inspired field recorder with spinning motorized tape reel, REC/PLAY/STOP transport, 16-segment VU bar, mic gain, and playable Web Audio synth memo takes.",
    descVi: "Máy ghi âm di động lấy cảm hứng TP-7 với cuộn băng quay thật, nút REC/PLAY/STOP, thanh đo VU 16 đoạn và phát lại bản ghi synth Web Audio.",
    jsx: `<FieldRecorder modelLabel="TP-7 FIELD RECORDER" initialMemo="MEMO 01 · TAPE A" />`,
    render: () => <FieldRecorder />,
  },
  {
    slug: "xy-pad",
    title: "XYPad",
    type: "block",
    category: "hardware",
    descEn: "2D vector modulation pad with crosshair trail, axis locking, optional spring-return, and keyboard fine-tuning.",
    descVi: "Bàn điều chế vector 2D có tâm ngắm, vệt chuyển động, khóa trục X/Y, hồi tâm lò xo và chỉnh tinh bằng bàn phím.",
    jsx: `<XYPad xLabel="CUTOFF" yLabel="RESO" defaultValue={{ x: 62, y: 48 }} />`,
    render: () => <XYPadLive />,
  },
  {
    slug: "channel-strip",
    title: "ChannelStrip",
    type: "block",
    category: "hardware",
    descEn: "Mixing console strip combining Trim/Pan rotary knobs, Mute/Solo/Rec switches, unity-detent fader, and 12-segment LED meter.",
    descVi: "Dải kênh bàn trộn âm thanh gồm núm Trim/Pan, công tắc Mute/Solo/Rec, cần trượt detent 0dB và cột LED 12 đoạn.",
    jsx: `<ChannelStrip name="SYNTH" channelNumber="01" defaultLevel={78} />`,
    render: () => <ChannelStripLive />,
  },
  {
    slug: "transport-bar",
    title: "TransportBar",
    type: "block",
    category: "hardware",
    wide: true,
    descEn: "DAW & sequencer transport bar with Rewind, Stop, Play/Pause, Record, Loop, Metronome, live bar:beat timecode, BPM stepper, and Tap Tempo.",
    descVi: "Thanh điều khiển phát DAW/sequencer gồm Tua đầu, Dừng, Phát/Tạm dừng, Thu, Lặp, Nhịp click, đồng hồ timecode và Tap Tempo.",
    jsx: `<TransportBar defaultBpm={124} defaultLoop />`,
    render: () => <TransportBar defaultBpm={124} />,
  },
  {
    slug: "modulation-matrix",
    title: "ModulationMatrix",
    type: "block",
    category: "hardware",
    wide: true,
    descEn: "Bipolar synth modulation matrix mapping sources (LFO, ENV, VEL, XY) to destinations with -100%..+100% depth cells, bypass, and clear.",
    descVi: "Ma trận điều chế lưỡng cực nối nguồn (LFO, ENV, VEL, XY) tới đích với độ sâu -100%..+100%, nút Bypass và xóa nhanh.",
    jsx: `<ModulationMatrix title="MODULATION MATRIX" />`,
    render: () => <ModulationMatrix />,
  },
  {
    slug: "theme-console",
    title: "ThemeConsole",
    type: "block",
    category: "hardware",
    wide: true,
    descEn: "Live hardware era, Light/Dark mode, and tactile Web Audio switcher wired directly to DialProvider.",
    descVi: "Bảng điều khiển đổi trực tiếp 5 kỷ nguyên phần cứng, chế độ Sáng/Tối và âm thanh.",
    jsx: `<ThemeConsole />`,
    render: () => <ThemeConsole />,
  },
];
