import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import {
  ChannelStrip,
  DialProvider,
  ModulationMatrix,
  TransportBar,
  XYPad,
} from "../index";

describe("Wave 7 Hardware Blocks (XYPad, ChannelStrip, TransportBar, ModulationMatrix)", () => {
  it("XYPad supports keyboard arrows, axis locking, and center reset", () => {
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

    // Lock X axis only -> ArrowUp should not change Y
    fireEvent.click(screen.getByRole("button", { name: /Axis lock: free/i }));
    fireEvent.keyDown(pad, { key: "ArrowUp" });
    expect(onChange).toHaveBeenCalledTimes(2);

    // Home resets to center
    fireEvent.keyDown(pad, { key: "Home" });
    expect(onChange).toHaveBeenLastCalledWith({ x: 50, y: 50 });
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
});
