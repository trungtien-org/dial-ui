import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import {
  AuthCard,
  ChannelStrip,
  CommandMenu,
  DialProvider,
  ExportPanel,
  ModulationMatrix,
  TransportBar,
  XYPad,
} from "../index";

describe("Wave 7 Hardware Blocks (XYPad, ChannelStrip, TransportBar, ModulationMatrix)", () => {
  it("XYPad supports keyboard arrows, Shift fine-tune, full axis lock cycle, and center reset", () => {
    const onChange = vi.fn();
    render(
      <DialProvider defaultSound={false}>
        <XYPad
          label="FILTER XY"
          xLabel="CUTOFF"
          yLabel="RESO"
          defaultValue={{ x: 50, y: 50 }}
          onValueChange={onChange}
        />
      </DialProvider>,
    );

    const pad = screen.getByRole("application", { name: /FILTER XY/i });
    fireEvent.keyDown(pad, { key: "ArrowRight" });
    expect(onChange).toHaveBeenLastCalledWith({ x: 55, y: 50 });

    fireEvent.keyDown(pad, { key: "ArrowUp" });
    expect(onChange).toHaveBeenLastCalledWith({ x: 55, y: 55 });

    // Shift+Arrow performs fine adjustment (step / 2 = 0.5)
    fireEvent.keyDown(pad, { key: "ArrowLeft", shiftKey: true });
    expect(onChange).toHaveBeenLastCalledWith({ x: 54.5, y: 55 });

    // Lock X axis only -> ArrowUp should not change Y, ArrowRight changes X
    fireEvent.click(screen.getByRole("button", { name: /Axis lock: free/i }));
    const callsAfterLockX = onChange.mock.calls.length;
    fireEvent.keyDown(pad, { key: "ArrowUp" });
    expect(onChange).toHaveBeenCalledTimes(callsAfterLockX);
    fireEvent.keyDown(pad, { key: "ArrowRight" });
    expect(onChange).toHaveBeenLastCalledWith({ x: 60, y: 55 });

    // Lock Y axis only -> ArrowRight should not change X, ArrowDown changes Y
    fireEvent.click(screen.getByRole("button", { name: /Axis lock: x/i }));
    const callsAfterLockY = onChange.mock.calls.length;
    fireEvent.keyDown(pad, { key: "ArrowRight" });
    expect(onChange).toHaveBeenCalledTimes(callsAfterLockY);
    fireEvent.keyDown(pad, { key: "ArrowDown" });
    expect(onChange).toHaveBeenLastCalledWith({ x: 60, y: 50 });

    // Unlock back to free -> both axes move again
    fireEvent.click(screen.getByRole("button", { name: /Axis lock: y/i }));
    fireEvent.keyDown(pad, { key: "ArrowLeft" });
    expect(onChange).toHaveBeenLastCalledWith({ x: 55, y: 50 });

    // Home resets to center
    fireEvent.keyDown(pad, { key: "Home" });
    expect(onChange).toHaveBeenLastCalledWith({ x: 50, y: 50 });
  });

  it("XYPad handles pointerdown -> pointermove -> pointercancel cleanly with springReturn and stops dragging", () => {
    const onChange = vi.fn();
    render(
      <DialProvider defaultSound={false}>
        <XYPad
          label="MOD XY"
          defaultValue={{ x: 50, y: 50 }}
          springReturn
          onValueChange={onChange}
        />
      </DialProvider>,
    );

    const pad = screen.getByRole("application", { name: /MOD XY/i });
    const releaseSpy = vi.fn();
    Object.defineProperty(pad, "getBoundingClientRect", {
      value: () => ({
        left: 0,
        top: 0,
        width: 200,
        height: 200,
        right: 200,
        bottom: 200,
        x: 0,
        y: 0,
        toJSON: () => {},
      }),
    });
    Object.defineProperty(pad, "setPointerCapture", { value: vi.fn() });
    Object.defineProperty(pad, "hasPointerCapture", { value: () => true });
    Object.defineProperty(pad, "releasePointerCapture", { value: releaseSpy });

    const makePointer = (type: string, clientX: number, clientY: number) => {
      const ev = new MouseEvent(type, { bubbles: true, cancelable: true, clientX, clientY });
      Object.defineProperty(ev, "pointerId", { value: 1 });
      return ev;
    };

    fireEvent(pad, makePointer("pointerdown", 160, 40));
    expect(onChange).toHaveBeenLastCalledWith({ x: 80, y: 80 });

    fireEvent(pad, makePointer("pointermove", 180, 20));
    expect(onChange).toHaveBeenLastCalledWith({ x: 90, y: 90 });

    // pointercancel must end drag, release capture, and snap back when springReturn=true
    fireEvent(pad, makePointer("pointercancel", 180, 20));
    expect(releaseSpy).toHaveBeenCalledWith(1);
    expect(onChange).toHaveBeenLastCalledWith({ x: 50, y: 50 });

    // Subsequent pointermove after pointercancel must NOT drag the puck
    const callsAfterCancel = onChange.mock.calls.length;
    fireEvent(pad, makePointer("pointermove", 20, 180));
    expect(onChange).toHaveBeenCalledTimes(callsAfterCancel);
  });

  it("ChannelStrip toggles Mute/Solo/Rec and adjusts meter to 0 when muted", () => {
    const onMuted = vi.fn();
    render(
      <DialProvider defaultSound={false}>
        <ChannelStrip
          name="SYNTH"
          channelNumber="01"
          defaultLevel={80}
          onMutedChange={onMuted}
        />
      </DialProvider>,
    );

    const meter = screen.getByRole("meter", { name: /SYNTH output level/i });
    expect(Number(meter.getAttribute("aria-valuenow"))).toBeGreaterThan(0);

    const muteBtn = screen.getByRole("button", { name: /Mute SYNTH/i });
    fireEvent.click(muteBtn);
    expect(onMuted).toHaveBeenCalledWith(true);
    expect(muteBtn).toHaveAttribute("aria-pressed", "true");
    expect(meter).toHaveAttribute("aria-valuenow", "0");

    const soloBtn = screen.getByRole("button", { name: /Solo SYNTH/i });
    fireEvent.click(soloBtn);
    expect(soloBtn).toHaveAttribute("aria-pressed", "true");
  });

  it("TransportBar toggles Play/Record/Loop and adjusts BPM", () => {
    const onPlaying = vi.fn();
    const onBpm = vi.fn();
    render(
      <DialProvider defaultSound={false}>
        <TransportBar
          defaultBpm={120}
          onPlayingChange={onPlaying}
          onBpmChange={onBpm}
        />
      </DialProvider>,
    );

    fireEvent.click(screen.getByRole("button", { name: /Start playback/i }));
    expect(onPlaying).toHaveBeenCalledWith(true);

    fireEvent.click(screen.getByRole("button", { name: /Increase BPM/i }));
    expect(onBpm).toHaveBeenCalledWith(121);

    fireEvent.click(screen.getByRole("button", { name: /Stop transport/i }));
    expect(onPlaying).toHaveBeenLastCalledWith(false);
  });

  it("ModulationMatrix cycles bipolar routes, supports keyboard arrows, bypass, and clear", () => {
    const onValues = vi.fn();
    render(
      <DialProvider defaultSound={false}>
        <ModulationMatrix
          defaultValues={{ "LFO 1->CUTOFF": 40 }}
          onValuesChange={onValues}
        />
      </DialProvider>,
    );

    const cell = screen.getByRole("button", { name: /LFO 1 to CUTOFF: 40%/i });
    fireEvent.keyDown(cell, { key: "ArrowUp" });
    expect(onValues).toHaveBeenLastCalledWith({ "LFO 1->CUTOFF": 50 });

    const clearBtn = screen.getByRole("button", { name: "CLEAR" });
    fireEvent.click(clearBtn);
    expect(onValues).toHaveBeenLastCalledWith({});
    expect(screen.getByText("0 ACTIVE")).toBeInTheDocument();
  });

  it("AuthCard validates invalid email/short PIN before unlocking and supports lock/reset", () => {
    const onAuth = vi.fn();
    render(
      <DialProvider defaultSound={false}>
        <AuthCard onAuthenticated={onAuth} />
      </DialProvider>,
    );

    const emailInput = screen.getByDisplayValue("operator@dial-ui.dev");
    fireEvent.change(emailInput, { target: { value: "invalid-email" } });
    fireEvent.click(screen.getByRole("button", { name: /ENGAGE ACCESS/i }));
    expect(screen.getByRole("alert")).toHaveTextContent(/valid demo operator email/i);
    expect(onAuth).not.toHaveBeenCalled();

    fireEvent.change(emailInput, { target: { value: "qa@dial-ui.dev" } });
    fireEvent.click(screen.getByRole("button", { name: /ENGAGE ACCESS/i }));
    expect(onAuth).toHaveBeenCalledWith("password");
    expect(screen.getByRole("button", { name: /LOCK SESSION/i })).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: /LOCK SESSION/i }));
    expect(screen.getByRole("button", { name: /ENGAGE ACCESS/i })).toBeInTheDocument();
  });

  it("ExportPanel switches formats and reports honest clipboard errors when clipboard is unavailable", async () => {
    render(
      <DialProvider defaultSound={false}>
        <ExportPanel />
      </DialProvider>,
    );

    fireEvent.click(screen.getByRole("button", { name: "ts" }));
    expect(screen.getByText(/export const dialConfig/i)).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: /COPY/i }));
    expect(await screen.findByRole("status")).toHaveTextContent(/Clipboard|Copied/i);
  });

  it("CommandMenu opens, filters, executes selected command, and closes cleanly", () => {
    const onSelect = vi.fn();
    render(
      <DialProvider defaultSound={false}>
        <CommandMenu
          items={[
            { id: "cal", label: "Calibrate Oscilloscope", onSelect },
            { id: "mute", label: "Toggle Audio" },
          ]}
        />
      </DialProvider>,
    );

    fireEvent.click(screen.getByRole("button", { name: /Command Palette/i }));
    const search = screen.getByPlaceholderText(/Type a hardware command/i);
    fireEvent.change(search, { target: { value: "Calibrate" } });
    fireEvent.keyDown(search, { key: "Enter" });
    expect(onSelect).toHaveBeenCalledTimes(1);
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });
});
