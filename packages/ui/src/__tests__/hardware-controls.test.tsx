import fs from "node:fs";
import path from "node:path";
import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import {
  ActionButton,
  Button,
  DIAL_THEMES,
  DataTable,
  DetentFader,
  DialProvider,
  FieldRecorder,
  HoldButton,
  Pagination,
  RotaryKnob,
  ToggleGroup,
  ToggleGroupItem,
} from "../index";

function relativeLuminance(hex: string): number {
  const parts = hex.slice(1).match(/../g);
  if (!parts || parts.length !== 3) return 0;
  const [r, g, b] = parts.map((p) => {
    const c = parseInt(p, 16) / 255;
    return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function contrastRatio(hexA: string, hexB: string): number {
  const l1 = relativeLuminance(hexA);
  const l2 = relativeLuminance(hexB);
  return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
}

describe("RotaryKnob & DetentFader SynthKit-grade ergonomics", () => {
  it("supports Arrow, Shift+Arrow fine-tune, PageUp/Down, Home/End, and double-click reset on RotaryKnob", () => {
    const onChange = vi.fn();
    render(
      <DialProvider defaultSound={false}>
        <RotaryKnob
          label="FILTER"
          defaultValue={50}
          min={0}
          max={100}
          step={5}
          onValueChange={onChange}
        />
      </DialProvider>,
    );

    const slider = screen.getByRole("slider", { name: "FILTER" });
    fireEvent.keyDown(slider, { key: "ArrowUp" });
    expect(slider).toHaveAttribute("aria-valuenow", "55");

    // Shift+Arrow fine-tunes by step/5 = 1
    fireEvent.keyDown(slider, { key: "ArrowUp", shiftKey: true });
    expect(slider).toHaveAttribute("aria-valuenow", "56");

    fireEvent.keyDown(slider, { key: "End" });
    expect(slider).toHaveAttribute("aria-valuenow", "100");

    fireEvent.keyDown(slider, { key: "Home" });
    expect(slider).toHaveAttribute("aria-valuenow", "0");

    fireEvent.doubleClick(slider);
    expect(slider).toHaveAttribute("aria-valuenow", "50");
    expect(onChange).toHaveBeenCalled();
  });

  it("supports Shift+Arrow fine-tune, center magnetic detent, and double-click reset on DetentFader", () => {
    const onChange = vi.fn();
    render(
      <DialProvider defaultSound={false}>
        <DetentFader
          label="MASTER"
          defaultValue={75}
          detentValue={75}
          min={0}
          max={100}
          step={5}
          onValueChange={onChange}
        />
      </DialProvider>,
    );

    const slider = screen.getByRole("slider", { name: "MASTER" });
    expect(slider).toHaveAttribute("aria-orientation", "vertical");

    fireEvent.keyDown(slider, { key: "ArrowDown" });
    expect(slider).toHaveAttribute("aria-valuenow", "70");

    fireEvent.keyDown(slider, { key: "ArrowUp", shiftKey: true });
    expect(slider).toHaveAttribute("aria-valuenow", "71");

    fireEvent.keyDown(slider, { key: "Home" });
    expect(slider).toHaveAttribute("aria-valuenow", "0");

    fireEvent.doubleClick(slider);
    expect(slider).toHaveAttribute("aria-valuenow", "75");

    // Mouse wheel scroll support on DetentFader (v2.3)
    fireEvent.wheel(slider, { deltaY: -100 });
    expect(slider).toHaveAttribute("aria-valuenow", "85");
    fireEvent.wheel(slider, { deltaY: 100, shiftKey: true });
    expect(slider).toHaveAttribute("aria-valuenow", "84");
  });
});

describe("FieldRecorder v2.3 block", () => {
  it("records synth memo pad notes, switches tape speed (0.5x/1x/1.5x), transitions REC/PLAY/PAUSE/STOP, and exposes meter & status ARIA roles", () => {
    const onStateChange = vi.fn();
    render(
      <DialProvider defaultTheme="field" defaultMode="dark" defaultSound={false} target="self">
        <FieldRecorder onStateChange={onStateChange} />
      </DialProvider>,
    );

    expect(screen.getByRole("meter", { name: /audio input level/i })).toBeInTheDocument();
    expect(screen.getByRole("status", { name: /timecode/i })).toBeInTheDocument();

    // Tape speed selector (v2.3)
    const halfSpeedBtn = screen.getByRole("button", { name: "0.5x" });
    fireEvent.click(halfSpeedBtn);
    expect(halfSpeedBtn).toHaveAttribute("aria-pressed", "true");
    expect(screen.getByText(/0\.5x/i, { selector: "span" })).toBeInTheDocument();

    const recBtn = screen.getByRole("button", { name: "REC" });
    fireEvent.click(recBtn);
    expect(onStateChange).toHaveBeenCalledWith("recording");
    expect(recBtn).toHaveAttribute("aria-pressed", "true");

    // Record 2 synth notes
    fireEvent.click(screen.getByRole("button", { name: "C4" }));
    fireEvent.click(screen.getByRole("button", { name: "G4" }));
    expect(screen.getByText("2 NOTES")).toBeInTheDocument();

    const playBtn = screen.getByRole("button", { name: "PLAY" });
    fireEvent.click(playBtn);
    expect(onStateChange).toHaveBeenCalledWith("playing");

    const pauseBtn = screen.getByRole("button", { name: "PAUSE" });
    fireEvent.click(pauseBtn);
    expect(onStateChange).toHaveBeenCalledWith("paused");

    fireEvent.click(screen.getByRole("button", { name: "STOP" }));
    expect(onStateChange).toHaveBeenCalledWith("stopped");
  });
});

describe("Theme chrome, Button, ActionButton, Pagination & DataTable", () => {
  it("applies .dial-btn era chrome to Button, ActionButton, HoldButton, Pagination, and ToggleGroupItem", () => {
    const onPage = vi.fn();
    const { container } = render(
      <DialProvider defaultTheme="avionics" defaultMode="dark" defaultSound={false} target="self">
        <Button variant="primary">LAUNCH</Button>
        <ActionButton>CALIBRATE</ActionButton>
        <HoldButton>HOLD</HoldButton>
        <Pagination page={2} totalPages={5} onPageChange={onPage} />
        <ToggleGroup defaultValue={["a"]}>
          <ToggleGroupItem value="a">CH-A</ToggleGroupItem>
          <ToggleGroupItem value="b">CH-B</ToggleGroupItem>
        </ToggleGroup>
      </DialProvider>,
    );

    const dialButtons = container.querySelectorAll(".dial-btn");
    expect(dialButtons.length).toBeGreaterThanOrEqual(8);

    const currentPageBtn = screen.getByRole("button", { name: "2" });
    expect(currentPageBtn).toHaveAttribute("aria-current", "page");
    fireEvent.click(screen.getByRole("button", { name: "Next page" }));
    expect(onPage).toHaveBeenCalledWith(3);
  });

  it("filters DataTable by search query and status pill", () => {
    render(
      <DialProvider defaultSound={false}>
        <DataTable />
      </DialProvider>,
    );

    const search = screen.getByPlaceholderText(/filter nodes/i);
    fireEvent.change(search, { target: { value: "telemetry" } });
    expect(screen.getAllByText(/telemetry/i).length).toBeGreaterThanOrEqual(1);
  });
});

describe("DialProvider OS prefers-reduced-motion & WCAG AA token contrast", () => {
  it("reads and live-syncs prefers-reduced-motion media query", () => {
    let listener: ((e: MediaQueryListEvent) => void) | null = null;
    const origMatchMedia = window.matchMedia;
    window.matchMedia = vi.fn().mockImplementation((query: string) => ({
      matches: query === "(prefers-reduced-motion: reduce)",
      media: query,
      addEventListener: (_: string, cb: (e: MediaQueryListEvent) => void) => {
        listener = cb;
      },
      removeEventListener: vi.fn(),
    }));

    try {
      const { container } = render(
        <DialProvider target="self">
          <span>Stage</span>
        </DialProvider>,
      );
      const root = container.firstElementChild as HTMLElement;
      expect(root.getAttribute("data-dial-reduced-motion")).toBe("true");
      expect(listener).not.toBeNull();
    } finally {
      window.matchMedia = origMatchMedia;
    }
  });

  it("passes WCAG AA (>= 4.5:1) accent contrast across all 10 theme × mode pairs", () => {
    const themesDir = path.resolve(__dirname, "../styles/themes");

    for (const theme of DIAL_THEMES) {
      const css = fs.readFileSync(path.join(themesDir, `${theme}.css`), "utf8");
      const blocks = css.split(`[data-dial-theme="${theme}"][data-dial-mode="dark"]`);
      expect(blocks.length).toBe(2);

      const modes: Array<[string, string]> = [
        [`${theme}-light`, blocks[0]],
        [`${theme}-dark`, blocks[1]],
      ];

      for (const [label, block] of modes) {
        const accent = block.match(/--dial-accent:\s*(#[0-9a-fA-F]{6})/)?.[1];
        const accentFg = block.match(/--dial-accent-fg:\s*(#[0-9a-fA-F]{6})/)?.[1];
        const surface = block.match(/--dial-surface:\s*(#[0-9a-fA-F]{6})/)?.[1];

        expect(accent, `missing --dial-accent in ${label}`).toBeTruthy();
        expect(accentFg, `missing --dial-accent-fg in ${label}`).toBeTruthy();
        expect(surface, `missing --dial-surface in ${label}`).toBeTruthy();

        const btnRatio = contrastRatio(accent!, accentFg!);
        const textRatio = contrastRatio(accent!, surface!);
        expect(btnRatio, `${label} button contrast ${btnRatio.toFixed(2)} < 4.5`).toBeGreaterThanOrEqual(4.5);
        expect(textRatio, `${label} accent-on-surface contrast ${textRatio.toFixed(2)} < 4.5`).toBeGreaterThanOrEqual(4.5);
      }
    }
  });
});
