import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import {
  ActionButton,
  AiAgentCard,
  AppShell,
  AudioDeckPlayer,
  AuthCard,
  Button,
  Calendar,
  ControlCenter,
  DIAL_ICONS,
  DIAL_THEMES,
  DataFlow,
  DataTable,
  DialPad,
  DialProvider,
  DetentFader,
  ExecutionTrace,
  ExportPanel,
  FloatingDock,
  FocusTimer,
  FullChat,
  Hardware404,
  HardwareChart,
  HardwareTerminal,
  HoldButton,
  KanbanBoard,
  Leaderboard,
  MarketingShowcase,
  NotificationCenter,
  OscilloscopeCanvas,
  OtpInput,
  PalettePicker,
  PatchCableBoard,
  PricingTable,
  ProjectChecklist,
  PromptLibrary,
  Questionnaire,
  RotaryKnob,
  SaveSlots,
  SecretField,
  SevenSegmentDisplay,
  StatBar,
  StepSequencer,
  TagInput,
  ThemeConsole,
  Timeline,
  ToggleGuardSwitch,
  UptimeHeatmap,
  VuMeter,
  WeatherInstrument,
  buildCatenaryPath,
  snapToDetents,
  stepSpringNeedle,
} from "../index";

describe("dial-ui core physics & theme system", () => {
  it("snaps rotary knob values to discrete detents", () => {
    expect(snapToDetents(23, 0, 100, 5)).toBe(25);
    expect(snapToDetents(88, 0, 100, 5)).toBe(100);
    expect(snapToDetents(11, 0, 100, 5)).toBe(0);
  });

  it("computes catenary cable path with natural downward sag", () => {
    const res = buildCatenaryPath(20, 40, 220, 40, 0.35);
    expect(res.d).toContain("M 20.0 40.0 C");
    expect(res.midY).toBeGreaterThan(40);
  });

  it("advances analog VU spring needle smoothly toward target", () => {
    const next = stepSpringNeedle(0, 0, 0.8, 0.016);
    expect(next.position).toBeGreaterThan(0);
    expect(next.velocity).toBeGreaterThan(0);
  });

  it("exposes all 5 hardware eras and 40+ vector icons", () => {
    expect(DIAL_THEMES).toEqual([
      "rams",
      "field",
      "eurorack",
      "avionics",
      "oscilloscope",
    ]);
    expect(Object.keys(DIAL_ICONS).length).toBeGreaterThanOrEqual(40);
  });
});

describe("DialProvider & ThemeConsole", () => {
  it("supports scoped target='self' theme & mode switching", () => {
    const { container } = render(
      <DialProvider defaultTheme="eurorack" defaultMode="dark" target="self" defaultSound={false}>
        <ThemeConsole />
      </DialProvider>,
    );

    const wrapper = container.firstElementChild as HTMLElement;
    expect(wrapper.getAttribute("data-dial-theme")).toBe("eurorack");
    expect(wrapper.getAttribute("data-dial-mode")).toBe("dark");

    fireEvent.click(screen.getByRole("button", { name: "Avionics" }));
    expect(wrapper.getAttribute("data-dial-theme")).toBe("avionics");

    fireEvent.click(screen.getByRole("button", { name: /switch to light mode/i }));
    expect(wrapper.getAttribute("data-dial-mode")).toBe("light");
  });
});

describe("Signature Hardware Components", () => {
  it("RotaryKnob responds to keyboard arrows and detents", () => {
    const onChange = vi.fn();
    render(
      <DialProvider defaultSound={false}>
        <RotaryKnob label="CUTOFF" defaultValue={50} min={0} max={100} detents={5} onValueChange={onChange} />
      </DialProvider>,
    );

    const slider = screen.getByRole("slider", { name: "CUTOFF" });
    expect(slider).toHaveAttribute("aria-valuenow", "50");

    fireEvent.keyDown(slider, { key: "ArrowUp" });
    expect(onChange).toHaveBeenCalledWith(75);
    expect(slider).toHaveAttribute("aria-valuenow", "75");

    fireEvent.keyDown(slider, { key: "Home" });
    expect(onChange).toHaveBeenCalledWith(0);
  });

  it("DetentFader responds to keyboard controls", () => {
    const onChange = vi.fn();
    render(
      <DialProvider defaultSound={false}>
        <DetentFader label="CH 1" defaultValue={50} min={0} max={100} step={5} onValueChange={onChange} />
      </DialProvider>,
    );
    const fader = screen.getByRole("slider", { name: "CH 1" });
    fireEvent.keyDown(fader, { key: "ArrowUp" });
    expect(onChange).toHaveBeenCalledWith(55);
  });

  it("ToggleGuardSwitch enforces two-step lift-guard then arm workflow", () => {
    const onChange = vi.fn();
    render(
      <DialProvider defaultSound={false}>
        <ToggleGuardSwitch label="IGNITION" onCheckedChange={onChange} />
      </DialProvider>,
    );

    const switchEl = screen.getByRole("switch", { name: /IGNITION/i });
    expect(switchEl).toHaveAttribute("aria-checked", "false");

    // Step 1: lift guard
    fireEvent.click(screen.getByRole("button", { name: /lift safety guard/i }));
    expect(onChange).not.toHaveBeenCalled();

    // Step 2: arm switch
    fireEvent.click(switchEl);
    expect(onChange).toHaveBeenCalledWith(true);
    expect(switchEl).toHaveAttribute("aria-checked", "true");

    // Step 3: closing guard automatically disarms
    fireEvent.click(screen.getByRole("button", { name: /IGNITION safety guard open/i }));
    expect(onChange).toHaveBeenCalledWith(false);
  });

  it("PatchCableBoard connects and disconnects output->input jacks", () => {
    const onChange = vi.fn();
    const ports = [
      { id: "vco-out", label: "OUT", module: "VCO", kind: "out" as const, x: 20, y: 50 },
      { id: "vcf-in", label: "IN", module: "VCF", kind: "in" as const, x: 80, y: 50 },
    ];

    render(
      <DialProvider defaultSound={false}>
        <PatchCableBoard ports={ports} connections={[]} onConnectionsChange={onChange} />
      </DialProvider>,
    );

    fireEvent.click(screen.getByRole("button", { name: /VCO OUT output jack/i }));
    fireEvent.click(screen.getByRole("button", { name: /VCF IN input jack/i }));

    expect(onChange).toHaveBeenCalledTimes(1);
    const nextConns = onChange.mock.calls[0][0];
    expect(nextConns).toHaveLength(1);
    expect(nextConns[0]).toMatchObject({ from: "vco-out", to: "vcf-in" });
  });

  it("renders VuMeter, SevenSegmentDisplay, OscilloscopeCanvas, StepSequencer, DialPad and Button cleanly", () => {
    const onPadChange = vi.fn();
    render(
      <DialProvider defaultSound={false}>
        <VuMeter value={68} mode="analog" label="LEFT" />
        <VuMeter value={72} rightValue={65} mode="led" label="MASTER" />
        <SevenSegmentDisplay value="440.0" label="FREQ" unit="Hz" />
        <OscilloscopeCanvas waveform="fm" frequency={3} amplitude={0.8} />
        <StepSequencer />
        <DialPad value="440" onChange={onPadChange} />
        <Button variant="primary" led="active">ENGAGE</Button>
      </DialProvider>,
    );

    expect(screen.getByText("ENGAGE")).toBeInTheDocument();
    expect(screen.getByRole("status", { name: "FREQ: 440.0 Hz" })).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "5" }));
    expect(onPadChange).toHaveBeenCalledWith("4405");
  });
});

describe("dial-ui v2.0 Base UI & Hardware App Blocks", () => {
  it("exposes 70+ precision technical vector icons", () => {
    expect(Object.keys(DIAL_ICONS).length).toBeGreaterThanOrEqual(70);
  });

  it("supports interactive TagInput, SecretField, OtpInput, Calendar, ActionButton & HoldButton", () => {
    const onTagChange = vi.fn();
    render(
      <DialProvider defaultSound={false}>
        <ActionButton>CALIBRATE</ActionButton>
        <HoldButton>HOLD CONFIRM</HoldButton>
        <Calendar locale="vi" />
        <OtpInput length={6} defaultValue="1234" />
        <SecretField value="dial_secret_1234567890" />
        <TagInput defaultValue={["48KHZ"]} onChange={onTagChange} />
      </DialProvider>,
    );

    const tagBox = screen.getByPlaceholderText(/add tag/i);
    fireEvent.change(tagBox, { target: { value: "EURORACK" } });
    fireEvent.keyDown(tagBox, { key: "Enter" });
    expect(onTagChange).toHaveBeenCalledWith(["48KHZ", "EURORACK"]);

    fireEvent.click(screen.getByRole("button", { name: /reveal secret/i }));
    expect(screen.getByText("dial_secret_1234567890")).toBeInTheDocument();
  });

  it("renders Data/Ops, AI/Dev, Workspace & SaaS blocks and handles HardwareTerminal & Hardware404 interaction", () => {
    render(
      <DialProvider defaultSound={false}>
        <DataTable />
        <DataFlow />
        <KanbanBoard />
        <Timeline />
        <UptimeHeatmap />
        <HardwareChart />
        <StatBar />
        <Leaderboard />
        <AiAgentCard />
        <ExecutionTrace />
        <FullChat />
        <PromptLibrary />
        <HardwareTerminal />
        <NotificationCenter />
        <AppShell />
        <ControlCenter />
        <FocusTimer />
        <ProjectChecklist />
        <ExportPanel />
        <PalettePicker />
        <AudioDeckPlayer />
        <Questionnaire />
        <PricingTable />
        <AuthCard />
        <MarketingShowcase />
        <Hardware404 />
        <WeatherInstrument />
        <SaveSlots />
        <FloatingDock />
      </DialProvider>,
    );

    const termInput = screen.getByPlaceholderText(/help \| status/i);
    fireEvent.change(termInput, { target: { value: "ping" } });
    fireEvent.keyDown(termInput, { key: "Enter" });
    expect(screen.getByText(/PONG from dsp-core-01/i)).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: /AUTO-LOCK 440Hz/i }));
    expect(screen.getByText(/CARRIER LOCKED/i)).toBeInTheDocument();
  });
});
