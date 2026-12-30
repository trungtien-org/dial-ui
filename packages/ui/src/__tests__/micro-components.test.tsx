import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import {
  AvatarGroup,
  ColorSwatchPicker,
  CopyField,
  DialProvider,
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

  it("StatusLed renders role='status' with non-color state label and code", () => {
    render(
      <DialProvider>
        <StatusLed status="signal" label="SIGNAL LOCK" code="48kHz" pulse />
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

  it("CopyField copies value and updates confirmation state", () => {
    const onCopy = vi.fn();
    render(
      <DialProvider>
        <CopyField label="SERIAL" value="DIAL-SK4-001" onCopy={onCopy} />
      </DialProvider>,
    );
    const btn = screen.getByRole("button", { name: /COPY SERIAL/i });
    fireEvent.click(btn);
    expect(onCopy).toHaveBeenCalledWith("DIAL-SK4-001");
    expect(btn).toHaveTextContent("COPIED");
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

  it("OscSparkline scrubs values via keyboard arrows with tabular readout", () => {
    render(
      <DialProvider>
        <OscSparkline label="DSP" unit="%" data={[10, 25, 40, 55]} />
      </DialProvider>,
    );
    const slider = screen.getByRole("slider", { name: "DSP sparkline" });
    expect(slider).toHaveAttribute("aria-valuenow", "3");
    fireEvent.keyDown(slider, { key: "ArrowLeft" });
    expect(slider).toHaveAttribute("aria-valuenow", "2");
    expect(slider).toHaveAttribute("aria-valuetext", "40.0 %");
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
});
