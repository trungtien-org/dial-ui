# dial-ui

**Tactile Hardware, Industrial Design & Analog Synth Component Library for React 19 & Tailwind CSS v4.**

One unified, accessible component API that transforms smoothly across **5 iconic hardware eras** (`rams`, `field`, `eurorack`, `avionics`, `oscilloscope`) × **Light & Dark modes** — built with smooth precision vector geometry (**zero pixel art**), tactile rotary/catenary/spring physics, zero-asset procedural Web Audio acoustics, dual distribution (standalone npm + shadcn Registry JSON), a zero-dependency stdio MCP Server, and 8 modular AI skills.

**[Live Interactive Showcase (EN / VI)](https://trungtien-org.github.io/dial-ui/)** · **[Design Manifesto](./docs/research-and-manifesto.md)** · **[Registry JSON](https://trungtien-org.github.io/dial-ui/r/registry.json)** · **[llms.txt](https://trungtien-org.github.io/dial-ui/llms.txt)**

---

## Visual Showcase

### Dieter Rams Industrial (Light) — Overview, 5-Era Stage & AI Model Control Deck
![dial-ui Rams Light Overview](./docs/screenshots/rams-light.png)

### Eurorack 3U Modular Synth & Vector Oscilloscope Lab (Dark · Tiếng Việt)
![dial-ui Eurorack Dark Synth Lab](./docs/screenshots/eurorack-dark-synth.png)

### Avionics Glass Cockpit & Mission Control Telemetry Rack (Dark · Tiếng Việt)
![dial-ui Avionics Dark MFD](./docs/screenshots/avionics-dark-mfd.png)

### Tektronix CRT Phosphor Vector Mastering Console (Dark · Tiếng Việt)
![dial-ui Oscilloscope Dark Mastering Console](./docs/screenshots/oscilloscope-dark-daw.png)

---

## 5 Hardware Eras (`data-dial-theme` × `data-dial-mode`)

| Era | Inspiration | Surface & Craft Signature |
|---|---|---|
| **`rams`** | Dieter Rams / Braun 1960s (SK4, T3, ET66) | Warm matte aluminum, perforated speaker dot grids, Braun signal orange & yellow accents |
| **`field`** | Teenage Engineering (OP-1 Field, TP-7, TX-6) | Bead-blasted aluminum, flush deep OLED displays, 4 color-coded rotary encoders |
| **`eurorack`** | 3U Modular Synth Rack (VCV / Make Noise) | Brushed anodized faceplates, corner mounting screws, 3.5mm patch jacks, catenary cords & LEDs |
| **`avionics`** | Glass Cockpit & MFD (NVIS) | Two-step guarded toggle switches, emerald HUD & Master Caution amber annunciators |
| **`oscilloscope`** | Tektronix CRT Vector Lab (465B / 2465B) | Smooth antialiased P31 green phosphor beams, subtle bloom & 10×8 technical graticules |

---

## What's Inside

- **32 Accessible Base UI Components** (`@base-ui/react` + CVA + Tailwind v4): `Button`, `Card`, `Badge`, `Input`, `Textarea`, `Label`, `Switch`, `Checkbox`, `RadioGroup`, `Select`, `Slider`, `Tabs`, `Dialog`, `AlertDialog`, `Popover`, `Tooltip`, `Accordion`, `Progress`, `Separator`, `Alert`, `Kbd`, `CodeBlock`, `Avatar`, `Table`, `Toast`, `DropdownMenu`, `ToggleGroup`, `ScrollArea`, `Collapsible`, `Spinner`, `Skeleton`, `Sheet`.
- **15 Signature Tactile Hardware Blocks**:
  - `RotaryKnob` — vertical drag, mouse wheel, Shift fine-tune, configurable detents, ARIA slider, Web Audio click
  - `DetentFader` — studio console fader with grooved metal cap & magnetic center detent
  - `ToggleGuardSwitch` — avionics two-step safety guard cover + heavy bat-handle switch
  - `VuMeter` — spring-damper moving-coil analog needle AND stereo peak-hold LED bar
  - `SevenSegmentDisplay` — luminous geometric SVG 7-segment readout
  - `OscilloscopeCanvas` — HiDPI smooth vector CRT waveform scope (sine, square, saw, triangle, FM, Lissajous XY)
  - `PatchCableBoard` — interactive 3.5mm Eurorack patch bay with catenary sag curve physics
  - `HardwareRack` & `RackModule`, `LedIndicator`, `StepSequencer`, `EncoderBank`, `AnnunciatorPanel`, `DialPad`, `SpectrumAnalyzer`, `ThemeConsole`.
- **45 Precision 24×24 Technical Vector SVG Icons** (`dial-ui/icons`).
- **Zero-Asset Procedural Web Audio Engine**: Synthesizes rotary detents, toggle clacks, safety guard flips, 3.5mm jack insertions, and analog synth voices with zero audio files and 100% SSR safety.
- **3 Interactive Studios & 3 Full-App Templates** in the bilingual EN / VI live showcase.

---

## Quick Start

### 1. Standalone npm package
```bash
npm install dial-ui
```

```tsx
import { DialProvider, RotaryKnob, ToggleGuardSwitch, OscilloscopeCanvas } from "dial-ui";
import "dial-ui/styles.css";

export function App() {
  return (
    <DialProvider defaultTheme="rams" defaultMode="light" defaultSound>
      <RotaryKnob label="CUTOFF" defaultValue={64} detents={11} unit="%" />
      <ToggleGuardSwitch label="MASTER ARM" />
      <OscilloscopeCanvas waveform="fm" frequency={2.6} />
    </DialProvider>
  );
}
```

### 2. `@dial-ui/cli` & shadcn-compatible Registry JSON
```bash
npx @dial-ui/cli init
npx @dial-ui/cli list
npx @dial-ui/cli add rotary-knob detent-fader toggle-guard-switch oscilloscope-canvas

# Or directly via shadcn CLI:
npx shadcn@latest add https://trungtien-org.github.io/dial-ui/r/rotary-knob.json
```

### 3. Built-in Zero-Dependency Stdio MCP Server
```json
{
  "mcpServers": {
    "dial-ui": {
      "command": "npx",
      "args": ["-y", "@dial-ui/cli", "mcp"]
    }
  }
}
```

### 4. Modular AI Skills (`dial-*`)
```bash
npx @dial-ui/cli skill list
npx @dial-ui/cli skill add all
```

---

## Development

```bash
npm install
npm run dev            # Start bilingual showcase at http://localhost:5178
npm run typecheck      # Typecheck packages/ui, packages/cli, apps/web
npm test               # Vitest UI suite + Node CLI/MCP protocol tests
npm run build          # Build UI (ESM/CJS/DTS/CSS), CLI, registry & web app
npm run build:registry # Regenerate apps/web/public/r/*.json & llms.txt
```

## License

MIT © 2026 [trungtien-org](https://github.com/trungtien-org)
