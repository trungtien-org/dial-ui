import * as React from "react";
import {
  AnnunciatorPanel,
  Badge,
  Button,
  DetentFader,
  EncoderBank,
  HardwareRack,
  LedIndicator,
  ModulationMatrix,
  OscilloscopeCanvas,
  PatchCableBoard,
  RackModule,
  RotaryKnob,
  SevenSegmentDisplay,
  SpectrumAnalyzer,
  StepSequencer,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
  ToggleGuardSwitch,
  VuMeter,
  XYPad,
  type EncoderParam,
  type OscilloscopeWaveform,
  type PatchConnection,
  type PatchPort,
  type XYPoint,
} from "dial-ui";
import type { CopyDict, Lang } from "../i18n";

const SYNTH_PORTS: PatchPort[] = [
  { id: "vco-out", label: "OUT", module: "VCO", kind: "out", x: 14, y: 26 },
  { id: "lfo-out", label: "SIN", module: "LFO", kind: "out", x: 14, y: 64 },
  { id: "vcf-in", label: "IN", module: "VCF", kind: "in", x: 48, y: 26 },
  { id: "vcf-cv", label: "CV", module: "VCF", kind: "in", x: 48, y: 64 },
  { id: "vcf-out", label: "OUT", module: "VCF", kind: "out", x: 66, y: 45 },
  { id: "out-in", label: "MAIN", module: "AMP", kind: "in", x: 88, y: 45 },
];

export function StudiosSection({
  copy,
  lang,
  asPageHeading = false,
}: {
  copy: CopyDict["studios"];
  lang: Lang;
  asPageHeading?: boolean;
}) {
  // Studio 1: AI Model Control Deck state
  const [temperature, setTemperature] = React.useState(0.7);
  const [topP, setTopP] = React.useState(0.92);
  const [freqPenalty, setFreqPenalty] = React.useState(0.15);
  const [maxTokens, setMaxTokens] = React.useState(2048);
  const [toolsArmed, setToolsArmed] = React.useState(true);
  const [strictJson, setStrictJson] = React.useState(false);

  const tokensPerSec = Math.round(92 - temperature * 18 + (strictJson ? -8 : 6) + (toolsArmed ? 14 : 0));
  const creativityMode =
    temperature < 0.35
      ? lang === "vi"
        ? "Xác định cao (Phân tích kỹ thuật)"
        : "Deterministic (Precision Engineering)"
      : temperature < 0.9
        ? lang === "vi"
          ? "Cân bằng (Suy luận & Thiết kế)"
          : "Balanced (Reasoning & Synthesis)"
        : lang === "vi"
          ? "Phân kỳ cao (Khám phá ý tưởng)"
          : "Divergent (Creative Exploration)";

  // Studio 2: Modular Patch Synth Lab state
  const [synthWave, setSynthWave] = React.useState<OscilloscopeWaveform>("sawtooth");
  const [synthCutoff, setSynthCutoff] = React.useState(1850);
  const [synthRes, setSynthRes] = React.useState(5.2);
  const [synthBpm, setSynthBpm] = React.useState(122);
  const [synthPlaying, setSynthPlaying] = React.useState(false);
  const [synthPulse, setSynthPulse] = React.useState(45);
  const [xyVec, setXyVec] = React.useState<XYPoint>({ x: 40, y: 44 });
  const [synthPatch, setSynthPatch] = React.useState<PatchConnection[]>([
    { id: "vco-out->vcf-in", from: "vco-out", to: "vcf-in", color: "#f2541b" },
    { id: "lfo-out->vcf-cv", from: "lfo-out", to: "vcf-cv", color: "#eab308" },
    { id: "vcf-out->out-in", from: "vcf-out", to: "out-in", color: "#22d3ee" },
  ]);

  // Studio 3: Mission Control Telemetry Rack state
  const [masterArm, setMasterArm] = React.useState(false);
  const [boosterIgn, setBoosterIgn] = React.useState(false);
  const [flightParams, setFlightParams] = React.useState<EncoderParam[]>([
    { id: "thrust", label: "THRUST", value: 78, min: 0, max: 100, unit: "%", color: "accent" },
    { id: "pitch", label: "PITCH", value: 14, min: -45, max: 45, unit: "°", color: "accent-2" },
    { id: "ox", label: "LOX PSI", value: 64, min: 0, max: 100, unit: "%", color: "accent-3" },
    { id: "gain", label: "GIMBAL", value: 52, min: 0, max: 100, unit: "%", color: "accent-4" },
  ]);

  const thrustVal = flightParams.find((p) => p.id === "thrust")?.value ?? 78;
  const oxVal = flightParams.find((p) => p.id === "ox")?.value ?? 64;

  return (
    <section className="flex flex-col gap-6">
      <div className="flex flex-col gap-2">
        <span className="dial-etched">{copy.eyebrow}</span>
        {asPageHeading ? (
          <h1 className="font-[family-name:var(--dial-font-display)] text-2xl font-bold tracking-tight text-[var(--dial-fg)] sm:text-3xl">
            {copy.title}
          </h1>
        ) : (
          <h2 className="font-[family-name:var(--dial-font-display)] text-2xl font-bold tracking-tight text-[var(--dial-fg)] sm:text-3xl">
            {copy.title}
          </h2>
        )}
        <p className="max-w-2xl text-sm text-[var(--dial-muted)] leading-relaxed">
          {copy.subtitle}
        </p>
      </div>

      <Tabs defaultValue="ai-deck">
        <TabsList>
          <TabsTrigger value="ai-deck">{copy.aiDeck}</TabsTrigger>
          <TabsTrigger value="synth-lab">{copy.synthLab}</TabsTrigger>
          <TabsTrigger value="mission-rack">{copy.missionRack}</TabsTrigger>
        </TabsList>

        {/* STUDIO 1: AI MODEL CONTROL DECK */}
        <TabsContent value="ai-deck">
          <HardwareRack
            title={lang === "vi" ? "BÀN ĐIỀU KHIỂN SUY LUẬN AI · DECK-9" : "AI MODEL CONTROL DECK · DECK-9"}
            modelCode="LLM-TUNER"
            status={toolsArmed ? "TOOLS ARMED" : "SANDBOXED"}
          >
            <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
              <RackModule name="SAMPLING PARAMETERS" hp="24 HP" className="min-w-0 lg:col-span-5">
                <div className="grid grid-cols-3 place-items-center gap-2 py-1 sm:gap-3">
                  <RotaryKnob
                    label="TEMP"
                    value={temperature}
                    min={0}
                    max={1.6}
                    step={0.05}
                    color="accent"
                    formatValue={(v) => v.toFixed(2)}
                    onValueChange={setTemperature}
                  />
                  <RotaryKnob
                    label="TOP-P"
                    value={topP}
                    min={0.1}
                    max={1}
                    step={0.02}
                    color="accent-2"
                    formatValue={(v) => v.toFixed(2)}
                    onValueChange={setTopP}
                  />
                  <RotaryKnob
                    label="PENALTY"
                    value={freqPenalty}
                    min={0}
                    max={2}
                    step={0.05}
                    color="accent-3"
                    formatValue={(v) => v.toFixed(2)}
                    onValueChange={setFreqPenalty}
                  />
                </div>
                <div className="flex flex-wrap items-center justify-around gap-4 border-t border-[var(--dial-border)] pt-3">
                  <DetentFader
                    label="MAX TOKENS"
                    value={maxTokens}
                    min={256}
                    max={8192}
                    step={256}
                    detentValue={2048}
                    height={120}
                    onValueChange={setMaxTokens}
                  />
                  <ToggleGuardSwitch
                    label="TOOL EXEC"
                    checked={toolsArmed}
                    onCheckedChange={setToolsArmed}
                    guardTone="warning"
                  />
                  <ToggleGuardSwitch
                    label="STRICT JSON"
                    checked={strictJson}
                    onCheckedChange={setStrictJson}
                    guardTone="accent"
                  />
                </div>
              </RackModule>

              <RackModule name="INFERENCE TELEMETRY" hp="32 HP" className="min-w-0 lg:col-span-7">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <SevenSegmentDisplay value={tokensPerSec} digits={3} label="THROUGHPUT" unit="tok/s" color="phosphor" />
                  <SevenSegmentDisplay value={maxTokens} digits={4} label="CONTEXT CAP" unit="tok" color="amber" />
                  <div className="flex flex-col gap-1.5">
                    <Badge variant="accent" dot>{creativityMode}</Badge>
                    <div className="flex items-center gap-3">
                      <LedIndicator on={toolsArmed} color="amber" label="MCP TOOLS" size="sm" />
                      <LedIndicator on={strictJson} color="cyan" label="SCHEMA" size="sm" />
                    </div>
                  </div>
                </div>

                <OscilloscopeCanvas
                  waveform={temperature > 1 ? "fm" : "sine"}
                  frequency={1.6 + temperature * 2.1}
                  amplitude={Math.min(0.95, 0.35 + topP * 0.55)}
                  modulation={freqPenalty / 2}
                  label="TOKEN ENTROPY & LATENCY JITTER"
                  timebaseLabel="10 ms/div"
                  voltsLabel="p95"
                  height={145}
                />

                <VuMeter value={Math.min(98, tokensPerSec)} mode="analog" label="GPU STREAM LOAD" unit="%" />

                <div className="dial-screen p-3 text-xs leading-relaxed">
                  <div className="mb-1 flex items-center justify-between opacity-65">
                    <span>LIVE PROMPT TRACE</span>
                    <span>
                      temp={temperature.toFixed(2)} · top_p={topP.toFixed(2)} · max={maxTokens}
                    </span>
                  </div>
                  <code>
                    {strictJson
                      ? `{"status":"calibrated","regime":"${creativityMode}","tools":${toolsArmed},"throughput_tps":${tokensPerSec}}`
                      : `> Reasoning stream locked (${creativityMode}). Tool calls ${toolsArmed ? "ENABLED" : "LOCKED"}. Sustaining ${tokensPerSec} tok/s.`}
                  </code>
                </div>
              </RackModule>
            </div>
          </HardwareRack>
        </TabsContent>

        {/* STUDIO 2: MODULAR PATCH SYNTH & OSCILLOSCOPE LAB */}
        <TabsContent value="synth-lab">
          <HardwareRack
            title={lang === "vi" ? "TỦ SYNTH EURORACK & MÁY ĐO SÓNG" : "MODULAR PATCH SYNTH & OSCILLOSCOPE LAB"}
            modelCode="3U-MODULAR"
            status={synthPlaying ? "AUDIO RUNNING" : "STANDBY"}
          >
            <div className="grid gap-5 lg:grid-cols-12">
              <div className="flex flex-col gap-4 lg:col-span-7">
                <PatchCableBoard
                  ports={SYNTH_PORTS}
                  connections={synthPatch}
                  onConnectionsChange={setSynthPatch}
                  active={synthPlaying || synthPatch.length > 0}
                  height={200}
                />
                <StepSequencer
                  bpm={synthBpm}
                  playing={synthPlaying}
                  onPlayingChange={setSynthPlaying}
                  waveform={synthWave === "fm" || synthWave === "lissajous" ? "sawtooth" : synthWave}
                  cutoff={synthCutoff}
                  resonance={synthRes}
                  onStepTrigger={(_idx, active) => setSynthPulse(active ? 88 : 28)}
                />
              </div>

              <div className="flex flex-col gap-4 lg:col-span-5">
                <OscilloscopeCanvas
                  waveform={synthWave}
                  frequency={1.4 + (synthCutoff / 4000) * 3.5}
                  amplitude={Math.max(0.25, synthPatch.length / 4)}
                  modulation={synthRes / 12}
                  secondaryTrace={synthPatch.some((c) => c.from === "lfo-out")}
                  label="VCO → VCF VECTOR MONITOR"
                  height={160}
                />

                <div className="dial-panel flex flex-col gap-3 p-3.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="dial-etched">VCO WAVEFORM</span>
                    <div className="flex flex-wrap gap-1">
                      {(["sawtooth", "square", "triangle", "fm", "lissajous"] as OscilloscopeWaveform[]).map((w) => (
                        <Button
                          key={w}
                          size="sm"
                          variant={synthWave === w ? "primary" : "recessed"}
                          onClick={() => setSynthWave(w)}
                        >
                          {w.slice(0, 3).toUpperCase()}
                        </Button>
                      ))}
                    </div>
                  </div>
                  <div className="flex flex-wrap items-center justify-around gap-3 pt-1">
                    <RotaryKnob
                      label="CUTOFF"
                      value={synthCutoff}
                      min={200}
                      max={4800}
                      step={50}
                      unit="Hz"
                      color="accent"
                      onValueChange={setSynthCutoff}
                    />
                    <RotaryKnob
                      label="RESO"
                      value={synthRes}
                      min={0.5}
                      max={12}
                      step={0.5}
                      color="accent-2"
                      formatValue={(v) => `Q ${v.toFixed(1)}`}
                      onValueChange={setSynthRes}
                    />
                    <RotaryKnob
                      label="TEMPO"
                      value={synthBpm}
                      min={70}
                      max={160}
                      step={2}
                      unit=" BPM"
                      color="accent-3"
                      onValueChange={setSynthBpm}
                    />
                  </div>
                </div>

                <SpectrumAnalyzer
                  energy={synthPlaying ? synthPulse / 100 : 0.55}
                  tilt={synthCutoff / 4800}
                  peakCenter={Math.min(0.9, synthRes / 13)}
                />
              </div>

              <div className="lg:col-span-5">
                <XYPad
                  label={lang === "vi" ? "ĐIỀU CHẾ XY · BỘ LỌC" : "FILTER XY VECTOR PAD"}
                  xLabel="CUTOFF"
                  yLabel="RESO"
                  value={xyVec}
                  height={164}
                  onValueChange={(next) => {
                    setXyVec(next);
                    setSynthCutoff(Math.round(200 + (next.x / 100) * 4600));
                    setSynthRes(Number((0.5 + (next.y / 100) * 11.5).toFixed(1)));
                  }}
                />
              </div>

              <div className="lg:col-span-7">
                <ModulationMatrix
                  title={lang === "vi" ? "MA TRẬN ĐIỀU CHẾ SYNTH" : "SYNTH MODULATION MATRIX"}
                />
              </div>
            </div>
          </HardwareRack>
        </TabsContent>

        {/* STUDIO 3: MISSION CONTROL TELEMETRY RACK */}
        <TabsContent value="mission-rack">
          <HardwareRack
            title={lang === "vi" ? "TỦ ĐIỀU HÀNH SỨ MỆNH AVIONICS MFD" : "MISSION CONTROL TELEMETRY RACK · MFD-04"}
            modelCode="NVIS-CERT"
            status={boosterIgn ? "IGNITION ACTIVE" : masterArm ? "ARMED" : "HOLD"}
          >
            <div className="grid gap-5 lg:grid-cols-12">
              <div className="flex flex-col gap-4 lg:col-span-5">
                <AnnunciatorPanel
                  title="FLIGHT DECK ANNUNCIATOR"
                  items={[
                    { id: "nav", label: "INS ALIGN", state: "nominal" },
                    { id: "bus", label: "BUS A+B", state: "nominal" },
                    { id: "arm", label: "MASTER ARM", state: masterArm ? "caution" : "off" },
                    { id: "ign", label: "IGNITION", state: boosterIgn ? "warning" : "off" },
                    { id: "lox", label: "LOX PRESS", state: oxVal > 82 ? "caution" : "nominal" },
                    { id: "com", label: "S-BAND TX", state: "info" },
                  ]}
                />

                <div className="dial-panel flex flex-wrap items-center justify-around gap-4 p-4">
                  <ToggleGuardSwitch
                    label="MASTER ARM"
                    checked={masterArm}
                    onCheckedChange={(v) => {
                      setMasterArm(v);
                      if (!v) setBoosterIgn(false);
                    }}
                    guardTone="warning"
                  />
                  <ToggleGuardSwitch
                    label="BOOSTER IGN"
                    checked={boosterIgn}
                    disabled={!masterArm}
                    onCheckedChange={setBoosterIgn}
                    guardTone="danger"
                  />
                  <SevenSegmentDisplay
                    value={boosterIgn ? "00:42" : "00:00"}
                    label="MET CLOCK"
                    color={boosterIgn ? "phosphor" : "amber"}
                  />
                </div>
              </div>

              <div className="flex flex-col gap-4 lg:col-span-7">
                <EncoderBank
                  title="FLIGHT VECTOR ENCODERS"
                  subtitle="AVIONICS BUS"
                  params={flightParams}
                  onParamChange={(id, val) =>
                    setFlightParams((prev) =>
                      prev.map((p) => (p.id === id ? { ...p, value: val } : p)),
                    )
                  }
                />

                <div className="grid gap-4 sm:grid-cols-2">
                  <VuMeter value={thrustVal} mode="analog" label="MAIN ENGINE" unit="%" />
                  <VuMeter value={oxVal} rightValue={Math.max(15, thrustVal - 10)} mode="led" label="CHAMBER PSI" unit="bar" />
                </div>

                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>SUBSYSTEM</TableHead>
                      <TableHead>TELEMETRY</TableHead>
                      <TableHead>STATUS</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    <TableRow>
                      <TableCell className="font-semibold">Main Gimbal Actuator</TableCell>
                      <TableCell className="font-[family-name:var(--dial-font-mono)]">
                        {thrustVal}% · {flightParams[1].value}°
                      </TableCell>
                      <TableCell>
                        <Badge variant={boosterIgn ? "warning" : "success"} dot>
                          {boosterIgn ? "FIRING" : "NOMINAL"}
                        </Badge>
                      </TableCell>
                    </TableRow>
                    <TableRow>
                      <TableCell className="font-semibold">Cryo LOX Manifold</TableCell>
                      <TableCell className="font-[family-name:var(--dial-font-mono)]">{oxVal} bar</TableCell>
                      <TableCell>
                        <Badge variant={oxVal > 82 ? "warning" : "success"} dot>
                          {oxVal > 82 ? "HIGH" : "STABLE"}
                        </Badge>
                      </TableCell>
                    </TableRow>
                  </TableBody>
                </Table>
              </div>
            </div>
          </HardwareRack>
        </TabsContent>
      </Tabs>
    </section>
  );
}
