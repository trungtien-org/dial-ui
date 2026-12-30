import * as React from "react";
import {
  AnnunciatorPanel,
  Badge,
  Button,
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  ChannelStrip,
  DialPad,
  HardwareRack,
  LedIndicator,
  OscilloscopeCanvas,
  Progress,
  RotaryKnob,
  SevenSegmentDisplay,
  SpectrumAnalyzer,
  Switch,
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
  TransportBar,
  VuMeter,
  useDialToast,
} from "dial-ui";
import type { CopyDict, Lang } from "../i18n";

export function TemplatesSection({
  copy,
  lang,
  asPageHeading = false,
}: {
  copy: CopyDict["templates"];
  lang: Lang;
  asPageHeading?: boolean;
}) {
  const { notify } = useDialToast();

  // Template 1: Audio Mastering Console (full Mute + Solo bus isolation + local JSON mix snapshot)
  const [chLevels, setChLevels] = React.useState([76, 68, 82, 60]);
  const [chMuted, setChMuted] = React.useState([false, false, false, false]);
  const [chSolo, setChSolo] = React.useState([false, false, false, false]);
  const [dawPlaying, setDawPlaying] = React.useState(false);
  const [dawBpm, setDawBpm] = React.useState(124);
  const [airEq, setAirEq] = React.useState(58);
  const [glueComp, setGlueComp] = React.useState(44);
  const [limiterOn, setLimiterOn] = React.useState(true);
  const [exportStatus, setExportStatus] = React.useState<string | null>(null);

  const anySolo = chSolo.some(Boolean);
  const effectiveChannelLevels = chLevels.map((lvl, idx) => {
    if (chMuted[idx]) return 0;
    if (anySolo && !chSolo[idx]) return 0;
    return lvl;
  });
  const activeChannelCount = effectiveChannelLevels.filter((v) => v > 0).length;
  const activeSum = effectiveChannelLevels.reduce((acc, v) => acc + v, 0);
  const masterLevel =
    activeChannelCount === 0
      ? 0
      : Math.min(96, Math.round(activeSum / (anySolo ? activeChannelCount : 4) + (limiterOn ? 4 : 12)));

  const resetMix = () => {
    setChLevels([76, 68, 82, 60]);
    setChMuted([false, false, false, false]);
    setChSolo([false, false, false, false]);
    setAirEq(58);
    setGlueComp(44);
    setLimiterOn(true);
    setExportStatus(null);
  };

  const exportMixSnapshot = () => {
    const names = ["DRUMS", "BASS", "SYNTH", "VOX"];
    const payload = {
      demo: "local-mix-snapshot",
      bpm: dawBpm,
      limiter: limiterOn,
      airEq,
      glueComp,
      masterLevel,
      soloActive: anySolo,
      channels: names.map((name, idx) => ({
        name,
        level: chLevels[idx],
        muted: chMuted[idx],
        solo: chSolo[idx],
        effectiveOutput: effectiveChannelLevels[idx],
      })),
    };
    const json = JSON.stringify(payload, null, 2);
    try {
      const blob = new Blob([json], { type: "application/json;charset=utf-8" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `dial-mix-${dawBpm}bpm.json`;
      a.click();
      URL.revokeObjectURL(url);
      setExportStatus(`Exported dial-mix-${dawBpm}bpm.json (${blob.size} B)`);
      notify({
        title: lang === "vi" ? "ĐÃ XUẤT BẢN MIX JSON (DEMO)" : "EXPORTED MIX SNAPSHOT (JSON)",
        description: `dial-mix-${dawBpm}bpm.json · ${blob.size} B · Master ${masterLevel}%`,
        tone: "success",
      });
    } catch {
      setExportStatus("Export unavailable in this environment");
    }
  };

  // Template 2: AI Agent Fleet Ops
  const [deployArmed, setDeployArmed] = React.useState(false);
  const [rateLimit, setRateLimit] = React.useState(72);

  // Template 3: Precision Field Workbench
  const [benchFreq, setBenchFreq] = React.useState("1000.0");
  const [benchGain, setBenchGain] = React.useState(0.74);
  const [benchFrozen, setBenchFrozen] = React.useState(false);
  const numericFreq = Math.max(0.5, Math.min(8, Number.parseFloat(benchFreq) / 400 || 2.5));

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

      <Tabs defaultValue="daw">
        <TabsList>
          <TabsTrigger value="daw">01 · {copy.daw}</TabsTrigger>
          <TabsTrigger value="fleet">02 · {copy.fleet}</TabsTrigger>
          <TabsTrigger value="bench">03 · {copy.bench}</TabsTrigger>
        </TabsList>

        {/* TEMPLATE 1: AUDIO MASTERING CONSOLE */}
        <TabsContent value="daw">
          <HardwareRack
            title={lang === "vi" ? "BÀN MASTERING 4 KÊNH · SSL-STYLE" : "4-CHANNEL MASTERING CONSOLE · MK-IV"}
            modelCode="96kHz / 32-BIT"
            status={dawPlaying ? `PLAYING · ${dawBpm} BPM` : limiterOn ? "LIMITER ENGAGED" : "BYPASS"}
          >
            <div className="flex flex-col gap-5">
              <TransportBar
                playing={dawPlaying}
                onPlayingChange={setDawPlaying}
                bpm={dawBpm}
                onBpmChange={setDawBpm}
              />

              <div className="grid gap-5 lg:grid-cols-12">
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4 lg:col-span-7">
                  {["DRUMS", "BASS", "SYNTH", "VOX"].map((name, idx) => (
                    <ChannelStrip
                      key={name}
                      name={name}
                      channelNumber={`0${idx + 1}`}
                      level={chLevels[idx]}
                      muted={chMuted[idx]}
                      solo={chSolo[idx]}
                      meterLevel={Math.round(effectiveChannelLevels[idx] * 0.9)}
                      color={
                        idx === 0
                          ? "accent"
                          : idx === 1
                            ? "accent-2"
                            : idx === 2
                              ? "accent-3"
                              : "accent-4"
                      }
                      onLevelChange={(next) =>
                        setChLevels((prev) => prev.map((v, i) => (i === idx ? next : v)))
                      }
                      onMutedChange={(next) =>
                        setChMuted((prev) => prev.map((m, i) => (i === idx ? next : m)))
                      }
                      onSoloChange={(next) =>
                        setChSolo((prev) => prev.map((s, i) => (i === idx ? next : s)))
                      }
                    />
                  ))}
                </div>

                <div className="flex flex-col gap-4 lg:col-span-5">
                  <VuMeter
                    value={masterLevel}
                    rightValue={masterLevel === 0 ? 0 : Math.max(6, masterLevel - 4)}
                    mode="led"
                    label={anySolo ? "MASTER BUS · SOLO ISOLATED" : "MASTER BUS STEREO"}
                  />
                  <SpectrumAnalyzer energy={masterLevel / 100} tilt={airEq / 100} peakCenter={glueComp / 100} />
                  <div className="dial-panel flex flex-col gap-3 p-3.5">
                    <div className="flex flex-wrap items-center justify-around gap-4">
                      <RotaryKnob label="AIR EQ" value={airEq} onValueChange={setAirEq} unit="%" />
                      <RotaryKnob label="GLUE COMP" value={glueComp} onValueChange={setGlueComp} color="accent-2" unit="%" />
                      <div className="flex flex-col items-center gap-2">
                        <Switch checked={limiterOn} onCheckedChange={setLimiterOn} label="True Peak" />
                        <div className="flex items-center gap-1.5">
                          <Button variant="primary" size="sm" onClick={exportMixSnapshot}>
                            {lang === "vi" ? "Xuất Mix JSON" : "Export Mix JSON"}
                          </Button>
                          <Button variant="secondary" size="sm" onClick={resetMix}>
                            {lang === "vi" ? "Đặt lại" : "Reset"}
                          </Button>
                        </div>
                      </div>
                    </div>
                    {exportStatus && (
                      <div
                        role="status"
                        className="border-t border-[var(--dial-border)] pt-2 font-[family-name:var(--dial-font-mono)] text-[11px] text-[var(--dial-muted)]"
                      >
                        {exportStatus}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </HardwareRack>
        </TabsContent>

        {/* TEMPLATE 2: AI AGENT FLEET TELEMETRY OPS */}
        <TabsContent value="fleet">
          <HardwareRack
            title={lang === "vi" ? "TRUNG TÂM GIÁM SÁT ĐỘI AI AGENT" : "AI AGENT FLEET TELEMETRY OPS"}
            modelCode="FLEET-OS"
            status={deployArmed ? "PROD DEPLOY ARMED" : "OBSERVE ONLY"}
          >
            <div className="grid gap-5 lg:grid-cols-12">
              <div className="flex flex-col gap-4 lg:col-span-5">
                <AnnunciatorPanel
                  title="CLUSTER HEALTH MATRIX"
                  items={[
                    { id: "orch", label: "ORCHESTRATOR", state: "nominal" },
                    { id: "eval", label: "EVAL RUNNER", state: "nominal" },
                    { id: "guard", label: "SAFETY RAIL", state: "nominal" },
                    { id: "quota", label: "TOKEN QUOTA", state: rateLimit > 80 ? "caution" : "nominal" },
                    { id: "prod", label: "PROD GATE", state: deployArmed ? "warning" : "off" },
                    { id: "mcp", label: "MCP BRIDGE", state: "info" },
                  ]}
                />
                <div className="dial-panel flex items-center justify-around gap-4 p-4">
                  <RotaryKnob
                    label="RATE CAP"
                    value={rateLimit}
                    onValueChange={setRateLimit}
                    unit="%"
                    color="accent-2"
                  />
                  <ToggleGuardSwitch
                    label="PROD PUSH"
                    checked={deployArmed}
                    onCheckedChange={setDeployArmed}
                  />
                </div>
              </div>

              <div className="flex flex-col gap-4 lg:col-span-7">
                <OscilloscopeCanvas
                  waveform="sine"
                  frequency={1.8 + rateLimit / 35}
                  amplitude={rateLimit / 100}
                  secondaryTrace
                  label="AGENT DISPATCH THROUGHPUT"
                  height={150}
                />
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>AGENT</TableHead>
                      <TableHead>ROLE</TableHead>
                      <TableHead>LOAD</TableHead>
                      <TableHead>STATE</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {[
                      { id: "lead-core", role: "Architect", load: 74, state: "success" as const, label: "ACTIVE" },
                      { id: "peer-synth", role: "Web Audio", load: 58, state: "info" as const, label: "RUNNING" },
                      { id: "qa-visual", role: "Playwright", load: 91, state: "warning" as const, label: "VERIFYING" },
                    ].map((row) => (
                      <TableRow key={row.id}>
                        <TableCell className="font-[family-name:var(--dial-font-mono)] font-semibold">
                          {row.id}
                        </TableCell>
                        <TableCell>{row.role}</TableCell>
                        <TableCell className="w-32">
                          <Progress value={row.load} segmented />
                        </TableCell>
                        <TableCell>
                          <Badge variant={row.state} dot>{row.label}</Badge>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </div>
          </HardwareRack>
        </TabsContent>

        {/* TEMPLATE 3: PRECISION FIELD WORKBENCH */}
        <TabsContent value="bench">
          <HardwareRack
            title={lang === "vi" ? "BÀN ĐO KỸ THUẬT TRƯỜNG · ET-66 + SCOPE" : "PRECISION FIELD WORKBENCH · ET-66 + SCOPE"}
            modelCode="BENCH-LAB"
            status={benchFrozen ? "TRACE HOLD" : "TRIGGERED"}
          >
            <div className="grid gap-5 lg:grid-cols-12">
              <div className="lg:col-span-4">
                <DialPad
                  value={benchFreq}
                  onChange={setBenchFreq}
                  onSubmit={(val) =>
                    notify({
                      title: "GENERATOR UPDATED",
                      description: `Signal generator locked to ${val} Hz`,
                      tone: "success",
                    })
                  }
                  unit="Hz"
                />
              </div>

              <div className="flex flex-col gap-4 lg:col-span-8">
                <OscilloscopeCanvas
                  waveform="sine"
                  frequency={numericFreq}
                  amplitude={benchGain}
                  frozen={benchFrozen}
                  label="CALIBRATED SIGNAL GENERATOR"
                  height={190}
                />

                <Card>
                  <CardHeader className="pb-2">
                    <CardTitle className="flex flex-wrap items-center justify-between gap-2 text-sm">
                      <span>{lang === "vi" ? "ĐỒNG HỒ ĐA NĂNG SỐ" : "DIGITAL MULTIMETER READOUT"}</span>
                      <div className="flex items-center gap-2">
                        <LedIndicator on={!benchFrozen} color="green" label="TRIG" size="sm" />
                        <Button
                          size="sm"
                          variant={benchFrozen ? "primary" : "hardware"}
                          onClick={() => setBenchFrozen((f) => !f)}
                        >
                          {benchFrozen ? "RESUME" : "HOLD"}
                        </Button>
                      </div>
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="flex flex-wrap items-center justify-between gap-4">
                    <SevenSegmentDisplay value={benchFreq} label="CARRIER" unit="Hz" color="phosphor" />
                    <SevenSegmentDisplay
                      value={(benchGain * 5.0).toFixed(2)}
                      label="Vpp"
                      unit="V"
                      color="cyan"
                    />
                    <RotaryKnob
                      label="AMPLITUDE"
                      value={benchGain}
                      min={0.1}
                      max={1}
                      step={0.02}
                      formatValue={(v) => `${(v * 5).toFixed(1)}V`}
                      onValueChange={setBenchGain}
                    />
                  </CardContent>
                </Card>
              </div>
            </div>
          </HardwareRack>
        </TabsContent>
      </Tabs>
    </section>
  );
}
