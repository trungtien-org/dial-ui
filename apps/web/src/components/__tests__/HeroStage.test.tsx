import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { act, fireEvent, render, screen } from "@testing-library/react";
import { DialProvider, dialAudio } from "dial-ui";
import { COPY } from "../../i18n";
import { HeroStage } from "../HeroStage";

describe("HeroStage synth audio, preset accuracy, ARP stability, gain 0%, and VU idle honesty", () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.restoreAllMocks();
    vi.useRealTimers();
  });

  function renderHero() {
    return render(
      <DialProvider defaultTheme="rams" defaultMode="light" defaultSound={false} target="self">
        <HeroStage
          copy={COPY.en.hero}
          lang="en"
          onExploreComponents={() => {}}
          onExploreStudios={() => {}}
        />
      </DialProvider>,
    );
  }

  it("auditions the very first note of a newly selected preset with the NEW preset parameters (no stale closure)", () => {
    const toneSpy = vi.spyOn(dialAudio, "playSynthTone").mockImplementation(() => {});
    const chordSpy = vi.spyOn(dialAudio, "playChordTone").mockImplementation(() => {});

    renderHero();

    // Default preset is BRAUN BELL (fm / triangle, chord=false). Switching to ACID 303 (sawtooth, freq=4.2, amp=0.86, mod=0.65)
    fireEvent.click(screen.getByRole("button", { name: "ACID 303" }));
    expect(toneSpy).toHaveBeenCalledTimes(1);
    const acidCall = toneSpy.mock.calls[0]?.[0];
    expect(acidCall).toBeDefined();
    expect(acidCall!.waveform).toBe("sawtooth");
    expect(acidCall!.cutoff).toBeCloseTo(700 + 4.2 * 900 + 0.65 * 1800, 3);
    expect(acidCall!.resonance).toBeCloseTo(2 + 0.65 * 8, 3);
    expect(acidCall!.volume).toBeCloseTo(0.86 * 0.2, 4);

    // Switching to OP-1 LEAD (sine, chord=true, freq=3.4, amp=0.82, mod=0.25) must immediately play a sine chord
    fireEvent.click(screen.getByRole("button", { name: "OP-1 LEAD" }));
    expect(chordSpy).toHaveBeenCalledTimes(1);
    const op1Call = chordSpy.mock.calls[0]?.[0];
    expect(op1Call).toBeDefined();
    expect(op1Call!.waveform).toBe("sine");
    expect(op1Call!.cutoff).toBeCloseTo(700 + 3.4 * 900 + 0.25 * 1800, 3);
  });

  it("keeps ARP timing steady when twisting knobs mid-beat and emits zero notes after stop or unmount", () => {
    const toneSpy = vi.spyOn(dialAudio, "playSynthTone").mockImplementation(() => {});
    const { unmount } = renderHero();

    // Start ARP on BRAUN BELL (112 BPM -> stepMs = round(60000 / 112 / 2) = 268ms)
    fireEvent.click(screen.getByRole("button", { name: "PLAY ARP" }));
    expect(toneSpy).toHaveBeenCalledTimes(1);
    const initialCutoff = toneSpy.mock.calls[0]?.[0]?.cutoff ?? 0;

    // Advance 100ms mid-beat and twist CUTOFF knob repeatedly -> MUST NOT fire extra off-beat notes
    act(() => {
      vi.advanceTimersByTime(100);
    });
    const cutoffSlider = screen.getByRole("slider", { name: "CUTOFF" });
    for (let i = 0; i < 5; i += 1) {
      fireEvent.keyDown(cutoffSlider, { key: "ArrowUp" });
    }
    expect(toneSpy).toHaveBeenCalledTimes(1);

    // Advance remaining 170ms (total 270ms >= 268ms) -> next scheduled step fires right on beat WITH new cutoff
    act(() => {
      vi.advanceTimersByTime(170);
    });
    expect(toneSpy).toHaveBeenCalledTimes(2);
    expect(toneSpy.mock.calls[1]?.[0]?.cutoff ?? 0).toBeGreaterThan(initialCutoff);

    // Stop ARP -> advancing 5 seconds must emit ZERO additional notes
    fireEvent.click(screen.getByRole("button", { name: "STOP ARP" }));
    const callsAfterStop = toneSpy.mock.calls.length;
    act(() => {
      vi.advanceTimersByTime(5000);
    });
    expect(toneSpy).toHaveBeenCalledTimes(callsAfterStop);

    // Start ARP again, then unmount -> advancing 5 seconds must emit ZERO additional notes
    fireEvent.click(screen.getByRole("button", { name: "PLAY ARP" }));
    const callsBeforeUnmount = toneSpy.mock.calls.length;
    unmount();
    act(() => {
      vi.advanceTimersByTime(5000);
    });
    expect(toneSpy).toHaveBeenCalledTimes(callsBeforeUnmount);
  });

  it("reports idle VU meter at 0 (-∞ dB) and produces complete silence when GAIN is turned to 0%", () => {
    const toneSpy = vi.spyOn(dialAudio, "playSynthTone").mockImplementation(() => {});
    renderHero();

    // Idle VU must be strictly 0 (-∞ dB), never faking live audio output
    const outputMeter = screen.getByRole("meter", { name: /OUTPUT · IDLE/i });
    expect(outputMeter.getAttribute("aria-valuenow")).toBe("0");
    expect(outputMeter.getAttribute("aria-valuetext")).toBe("-∞ dB");

    // Set GAIN to 0% via Home key
    const gainSlider = screen.getByRole("slider", { name: "GAIN" });
    fireEvent.keyDown(gainSlider, { key: "Home" });
    expect(gainSlider.getAttribute("aria-valuenow")).toBe("0");

    // Pressing C4 at 0% gain must emit ZERO audio and keep VU strictly at 0
    fireEvent.pointerDown(screen.getByRole("button", { name: /Play note C4/i }));
    expect(toneSpy).toHaveBeenCalledTimes(0);
    expect(screen.getByRole("meter", { name: /OUTPUT · IDLE/i }).getAttribute("aria-valuenow")).toBe("0");
  });
});
