import fs from "node:fs";
import path from "node:path";
import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import {
  AvatarGroup,
  ColorSwatchPicker,
  CopyField,
  DialProvider,
  Drawer,
  EmptyState,
  InlineEdit,
  OscSparkline,
  PrecisionStepper,
  SafetySlideSwitch,
  SegmentedSwitch,
  SignalRating,
  StatusLed,
  TechCallout,
} from "../index";

describe("v2.4.0 Tactile Hardware Micro-Components", () => {
  it("SegmentedSwitch supports selection & keyboard arrow navigation", () => {
    const onChange = vi.fn();
    render(
      <DialProvider defaultTheme="rams">
        <SegmentedSwitch
          label="Waveform"
          defaultValue="sine"
          onValueChange={onChange}
          options={[
            { value: "sine", label: "SINE" },
            { value: "tri", label: "TRI" },
            { value: "sqr", label: "SQR" },
          ]}
        />
      </DialProvider>,
    );

    const sine = screen.getByRole("radio", { name: "SINE" });
    const tri = screen.getByRole("radio", { name: "TRI" });
    expect(sine).toHaveAttribute("aria-checked", "true");

    fireEvent.keyDown(sine, { key: "ArrowRight" });
    expect(tri).toHaveAttribute("aria-checked", "true");
    expect(onChange).toHaveBeenCalledWith("tri");
  });

  it("PrecisionStepper increments, clamps, and supports Shift 10x keyboard stepping", () => {
    const onChange = vi.fn();
    render(
      <DialProvider>
        <PrecisionStepper
          label="Tempo"
          defaultValue={120}
          min={40}
          max={200}
          step={1}
          unit="BPM"
          onValueChange={onChange}
        />
      </DialProvider>,
    );

    const spin = screen.getByRole("spinbutton", { name: "Tempo" });
    expect(spin).toHaveAttribute("aria-valuenow", "120");

    fireEvent.keyDown(spin, { key: "ArrowUp", shiftKey: true });
    expect(spin).toHaveAttribute("aria-valuenow", "130");
    expect(onChange).toHaveBeenLastCalledWith(130);

    fireEvent.keyDown(spin, { key: "End" });
    expect(spin).toHaveAttribute("aria-valuenow", "200");

    fireEvent.keyDown(spin, { key: "Home" });
    expect(spin).toHaveAttribute("aria-valuenow", "40");
  });

  it("StatusLed omits role='status' by default and attaches it when live={true}", () => {
    const { rerender } = render(
      <DialProvider>
        <StatusLed status="signal" label="SIGNAL LOCK" code="48kHz" pulse />
      </DialProvider>,
    );
    expect(screen.queryByRole("status")).not.toBeInTheDocument();
    expect(screen.getByText("SIGNAL LOCK")).toBeInTheDocument();
    expect(screen.getByText("48kHz")).toBeInTheDocument();

    rerender(
      <DialProvider>
        <StatusLed status="signal" label="SIGNAL LOCK" code="48kHz" live />
      </DialProvider>,
    );
    const status = screen.getByRole("status");
    expect(status).toHaveTextContent("SIGNAL LOCK");
    expect(status).toHaveTextContent("48kHz");
  });

  it("TechCallout displays technical code and dismisses cleanly", () => {
    const onDismiss = vi.fn();
    render(
      <DialProvider>
        <TechCallout tone="voltage" code="±12V RAIL" title="Check polarity" dismissible onDismiss={onDismiss}>
          Red stripe down.
        </TechCallout>
      </DialProvider>,
    );
    expect(screen.getByRole("alert")).toHaveTextContent("±12V RAIL");
    fireEvent.click(screen.getByRole("button", { name: "Dismiss callout" }));
    expect(onDismiss).toHaveBeenCalledTimes(1);
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
  });

  it("CopyField copies value and updates confirmation state when clipboard resolves", async () => {
    const writeText = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, "clipboard", {
      value: { writeText },
      configurable: true,
    });
    const onCopy = vi.fn();
    render(
      <DialProvider>
        <CopyField label="SERIAL" value="DIAL-SK4-001" onCopy={onCopy} />
      </DialProvider>,
    );
    const btn = screen.getByRole("button", { name: /COPY SERIAL/i });
    fireEvent.click(btn);
    expect(writeText).toHaveBeenCalledWith("DIAL-SK4-001");
    await screen.findByRole("button", { name: "COPIED" });
    expect(onCopy).toHaveBeenCalledWith("DIAL-SK4-001");
  });

  it("InlineEdit commits on Enter and reverts on Escape", () => {
    const onSave = vi.fn();
    render(
      <DialProvider>
        <InlineEdit prefix="CH01" defaultValue="LEAD SYNTH" onSave={onSave} />
      </DialProvider>,
    );

    fireEvent.click(screen.getByRole("button", { name: /LEAD SYNTH/i }));
    const input = screen.getByRole("textbox");
    fireEvent.change(input, { target: { value: "BASS BUS" } });
    fireEvent.keyDown(input, { key: "Enter" });
    expect(onSave).toHaveBeenCalledWith("BASS BUS");
    expect(screen.getByRole("button", { name: /BASS BUS/i })).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: /BASS BUS/i }));
    const input2 = screen.getByRole("textbox");
    fireEvent.change(input2, { target: { value: "DISCARD ME" } });
    fireEvent.keyDown(input2, { key: "Escape" });
    expect(screen.getByRole("button", { name: /BASS BUS/i })).toBeInTheDocument();
  });

  it("AvatarGroup caps visible members and displays +N overflow", () => {
    render(
      <DialProvider>
        <AvatarGroup
          max={2}
          members={[
            { id: "1", name: "Minh Tran", initials: "MT" },
            { id: "2", name: "Linh Nguyen", initials: "LN" },
            { id: "3", name: "Kenji Sato", initials: "KS" },
            { id: "4", name: "Elena Rossi", initials: "ER" },
          ]}
        />
      </DialProvider>,
    );
    const group = screen.getByRole("group");
    expect(group).toHaveTextContent("MT");
    expect(group).toHaveTextContent("LN");
    expect(group).toHaveTextContent("+2");
  });

  it("SignalRating updates level via arrow keys and click", () => {
    const onChange = vi.fn();
    render(
      <DialProvider>
        <SignalRating label="Drive" defaultValue={3} onValueChange={onChange} />
      </DialProvider>,
    );
    const bar3 = screen.getByRole("radio", { name: /3 of 5/i });
    fireEvent.keyDown(bar3, { key: "ArrowRight" });
    expect(onChange).toHaveBeenCalledWith(4);
    expect(screen.getByRole("radio", { name: /4 of 5/i })).toHaveAttribute("aria-checked", "true");
  });

  it("OscSparkline scrubs values via keyboard arrows with tabular readout and unit delta", () => {
    render(
      <DialProvider>
        <OscSparkline label="DSP" unit="%" data={[10, 25, 40, 55]} />
      </DialProvider>,
    );
    const slider = screen.getByRole("slider", { name: "DSP sparkline" });
    expect(slider).toHaveAttribute("aria-valuenow", "3");
    expect(screen.getByText("+45.0 pp")).toBeInTheDocument();
    fireEvent.keyDown(slider, { key: "ArrowLeft" });
    expect(slider).toHaveAttribute("aria-valuenow", "2");
    expect(slider).toHaveAttribute("aria-valuetext", "40.0 %");
    expect(screen.getByText("+30.0 pp")).toBeInTheDocument();
  });

  it("SafetySlideSwitch supports keyboard Enter confirm fallback and Reset", () => {
    const onConfirm = vi.fn();
    const onReset = vi.fn();
    render(
      <DialProvider>
        <SafetySlideSwitch onConfirm={onConfirm} onReset={onReset} />
      </DialProvider>,
    );

    const toggle = screen.getByRole("switch");
    expect(toggle).toHaveAttribute("aria-checked", "false");
    fireEvent.keyDown(toggle, { key: "Enter" });
    expect(onConfirm).toHaveBeenCalledTimes(1);
    expect(toggle).toHaveAttribute("aria-checked", "true");

    fireEvent.click(screen.getByRole("button", { name: "RESET" }));
    expect(onReset).toHaveBeenCalledTimes(1);
    expect(toggle).toHaveAttribute("aria-checked", "false");
  });

  it("ColorSwatchPicker selects swatches via click and arrow keys", () => {
    const onChange = vi.fn();
    render(
      <DialProvider>
        <ColorSwatchPicker defaultValue="braun-orange" onValueChange={onChange} />
      </DialProvider>,
    );
    const first = screen.getByRole("radio", { name: /Braun Signal/i });
    fireEvent.keyDown(first, { key: "ArrowRight" });
    expect(onChange).toHaveBeenCalledWith(
      "op1-cobalt",
      expect.objectContaining({ id: "op1-cobalt", name: "Field Cobalt" }),
    );
  });

  it("EmptyState renders accessible role='status' standby panel", () => {
    render(
      <DialProvider>
        <EmptyState code="STANDBY" title="No signal connected" description="Patch 3.5mm input." />
      </DialProvider>,
    );
    const status = screen.getByRole("status");
    expect(status).toHaveTextContent("No signal connected");
    expect(status).toHaveTextContent("STANDBY");
  });

  it("Drawer opens via Base UI dialog trigger and closes via close button", () => {
    render(
      <DialProvider>
        <Drawer
          title="Calibration Bay"
          description="Adjust zero-point offset"
          trigger={<span>Open bay</span>}
        >
          <div>Bay controls</div>
        </Drawer>
      </DialProvider>,
    );
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Open bay" }));
    const dialog = screen.getByRole("dialog");
    expect(dialog).toHaveTextContent("Calibration Bay");
    fireEvent.click(screen.getByRole("button", { name: "Close drawer" }));
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });
});

function relativeLuminance(hex: string): number {
  const clean = hex.replace("#", "");
  const [r, g, b] = [0, 2, 4].map((i) => {
    const v = parseInt(clean.slice(i, i + 2), 16) / 255;
    return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function contrastRatio(a: string, b: string): number {
  const la = relativeLuminance(a);
  const lb = relativeLuminance(b);
  return (Math.max(la, lb) + 0.05) / (Math.min(la, lb) + 0.05);
}

function parseThemeBlocks(css: string): { light: Record<string, string>; dark: Record<string, string> } {
  const blocks = [...css.matchAll(/\{([\s\S]*?)\}/g)].map((m) => m[1]);
  const extract = (body: string) => {
    const vars: Record<string, string> = {};
    for (const m of body.matchAll(/(--dial-[a-z0-9-]+)\s*:\s*(#[0-9a-fA-F]{6})\s*;/g)) {
      vars[m[1]] = m[2];
    }
    return vars;
  };
  return {
    light: extract(blocks[0] ?? ""),
    dark: extract(blocks[1] ?? ""),
  };
}

describe("WCAG AA Contrast across all 10 era × mode combinations", () => {
  const themesDir = path.resolve(__dirname, "../styles/themes");
  const eraNames = ["rams", "field", "eurorack", "avionics", "oscilloscope"] as const;

  for (const era of eraNames) {
    const css = fs.readFileSync(path.join(themesDir, `${era}.css`), "utf8");
    const parsed = parseThemeBlocks(css);

    for (const mode of ["light", "dark"] as const) {
      it(`${era}.${mode} satisfies WCAG AA contrast invariants`, () => {
        const t = parsed[mode];
        expect(contrastRatio(t["--dial-fg"], t["--dial-surface"])).toBeGreaterThanOrEqual(4.5);
        expect(contrastRatio(t["--dial-muted"], t["--dial-recessed"])).toBeGreaterThanOrEqual(4.5);
        expect(contrastRatio(t["--dial-success-fg"], t["--dial-success"])).toBeGreaterThanOrEqual(4.5);
        expect(contrastRatio(t["--dial-warning-fg"], t["--dial-warning"])).toBeGreaterThanOrEqual(4.5);
        expect(contrastRatio(t["--dial-danger-fg"], t["--dial-danger"])).toBeGreaterThanOrEqual(4.5);
        expect(contrastRatio(t["--dial-success"], t["--dial-recessed"])).toBeGreaterThanOrEqual(3.0);
        expect(contrastRatio(t["--dial-danger"], t["--dial-surface"])).toBeGreaterThanOrEqual(3.0);
        if (mode === "light") {
          expect(contrastRatio(t["--dial-warning"], t["--dial-surface"])).toBeGreaterThanOrEqual(4.5);
        } else {
          expect(contrastRatio(t["--dial-warning"], t["--dial-surface"])).toBeGreaterThanOrEqual(3.0);
        }
      });
    }
  }
});
