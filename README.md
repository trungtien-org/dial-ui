# dial-ui (v2.2.0)

[![CI](https://github.com/trungtien-org/dial-ui/actions/workflows/ci.yml/badge.svg)](https://github.com/trungtien-org/dial-ui/actions/workflows/ci.yml)
[![Pages](https://github.com/trungtien-org/dial-ui/actions/workflows/pages.yml/badge.svg)](https://trungtien-org.github.io/dial-ui/)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](./LICENSE)
[![Version](https://img.shields.io/badge/version-2.2.0-orange.svg)](./CHANGELOG.md)

**Tactile Hardware, Industrial Design & Analog Synth Component Library for React 19 & Tailwind CSS v4.**

One unified, accessible component API that transforms smoothly across **5 iconic hardware eras** (`rams`, `field`, `eurorack`, `avionics`, `oscilloscope`) × **Light & Dark modes** — built with smooth precision vector geometry (**zero pixel art**), tactile rotary/catenary/spring physics, zero-asset procedural Web Audio acoustics, 100% real shadcn Registry JSON distribution (`102` items), an offline-bundled standalone CLI & stdio MCP Server, and 8 modular AI skills.

**[Live Interactive Showcase (EN / VI)](https://trungtien-org.github.io/dial-ui/)** · **[Component Docs](https://trungtien-org.github.io/dial-ui/docs/rotary-knob)** · **[Releases](./CHANGELOG.md)** · **[Registry JSON](https://trungtien-org.github.io/dial-ui/r/registry.json)** · **[llms.txt](https://trungtien-org.github.io/dial-ui/llms.txt)**

---

## Visual Showcase (v2.2)

### Dieter Rams Industrial (Light) — Playable Synth Instrument & 5 Hardware Eras
![dial-ui Rams Light Overview](./docs/screenshots/rams-light.png)

### Teenage Engineering Field (Dark) — Flush OLED & FieldRecorder Block
![dial-ui Field Dark FieldRecorder](./docs/screenshots/field-dark-recorder.png)

### Eurorack 3U Modular Synth (Dark · Tiếng Việt)
![dial-ui Eurorack Dark Synth Lab](./docs/screenshots/eurorack-dark-synth.png)

### Avionics Glass Cockpit MFD (Dark · Tiếng Việt)
![dial-ui Avionics Dark MFD](./docs/screenshots/avionics-dark-mfd.png)

### Tektronix CRT Phosphor Vector Oscilloscope (Dark · Tiếng Việt)
![dial-ui Oscilloscope Dark](./docs/screenshots/oscilloscope-dark-daw.png)

---

## 5 Hardware Eras (`data-dial-theme` × `data-dial-mode`)

| Era | Inspiration | Surface & Craft Signature |
|---|---|---|
| **`rams`** | Dieter Rams / Braun 1960s (SK4, T3, ET66) | Warm matte aluminum, perforated speaker dot grids, ET-66 pill keycaps, Braun Signal Orange accents |
| **`field`** | Teenage Engineering (OP-1 Field, TP-7, TX-6) | Bead-blasted CNC aluminum, flush pitch-black OLED displays, 4 color-coded rotary encoders |
| **`eurorack`** | 3U Modular Synth Rack (VCV / Make Noise) | Brushed anodized faceplates, corner mounting screws, 3.5mm patch jacks, catenary cords & LEDs |
| **`avionics`** | Glass Cockpit & MFD (NVIS) | 45° chamfered corners, guarded safety toggle switches, emerald HUD & Master Caution amber hazard stripes |
| **`oscilloscope`** | Tektronix CRT Vector Lab (465B / 2465B) | Smooth antialiased P31 green phosphor beams, subtle bloom & 10×8 technical graticules (Light = daylight bench chassis + dark CRT bezel) |

---

## What's Inside (v2.2.0 — 102 Registry Items · 100% Live Showcase)

- **54 Accessible Base UI Components** (`@base-ui/react` + CVA + Tailwind v4): `Button`, `ActionButton & HoldButton`, `Card`, `Badge`, `Input`, `InputGroup`, `FormField · SearchInput · NumberStepper`, `Textarea`, `Label`, `Switch`, `Checkbox`, `RadioGroup`, `Select`, `Combobox`, `Slider`, `OtpInput`, `SecretField`, `TagInput`, `FileDropzone`, `Calendar`, `DatePicker`, `AnimatedNumber & Countdown`, `AnnouncementBar`, `Tabs`, `Dialog`, `AlertDialog`, `Drawer`, `Sheet`, `Popover`, `HoverCard`, `Tooltip`, `CommandMenu`, `ContextMenu & Menubar`, `DropdownMenu`, `Breadcrumb`, `Pagination`, `Carousel`, `Resizable`, `Accordion`, `Collapsible`, `Progress`, `Separator`, `Alert`, `Kbd`, `CodeBlock`, `JsonInspector`, `Avatar`, `Table`, `Toast`, `ToggleGroup`, `ScrollArea`, `Spinner`, `Skeleton`, `AspectRatio & EmptyState`.
- **16 Signature Tactile Hardware Blocks**:
  - **`FieldRecorder`** *(new in v2.2)*, `RotaryKnob`, `DetentFader`, `ToggleGuardSwitch`, `VuMeter`, `SevenSegmentDisplay`, `OscilloscopeCanvas`, `PatchCableBoard`, `HardwareRack`, `LedIndicator`, `StepSequencer`, `EncoderBank`, `AnnunciatorPanel`, `DialPad`, `SpectrumAnalyzer`, `ThemeConsole`.
- **29 Hardware-Crafted App, Data/Ops, AI/Dev & SaaS Blocks**:
  - **Data & Ops:** `DataTable`, `DataFlow`, `KanbanBoard`, `Timeline`, `UptimeHeatmap`, `HardwareChart`, `StatBar`, `Leaderboard`
  - **AI & Developer:** `AiAgentCard`, `ExecutionTrace`, `FullChat`, `PromptLibrary`, `HardwareTerminal`, `NotificationCenter`
  - **Workspace & Productivity:** `AppShell`, `ControlCenter`, `FocusTimer`, `ProjectChecklist`, `ExportPanel`, `PalettePicker`, `AudioDeckPlayer`, `Questionnaire`
  - **SaaS, Marketing & Delight:** `PricingTable`, `AuthCard`, `MarketingShowcase`, `Hardware404`, `WeatherInstrument`, `SaveSlots`, `FloatingDock & FolderDeck`
- **71 Precision 24×24 Technical Vector SVG Icons** (`dial-ui/icons`).
- **Dedicated Component Docs (`/docs/:slug`)** for all 101 UI & block items with extracted TypeScript props tables, isolated 5-era live switcher, JSX snippets, and one-click shadcn install.

---

## Quick Start

### 1. Direct shadcn Registry JSON (Recommended — Works Immediately)
Every registry item uses full-URL `registryDependencies`, standard `@/components/ui/dial/*` & `@/lib/dial/*` aliases, and complete npm dependency lists:

```bash
npx shadcn@latest add https://trungtien-org.github.io/dial-ui/r/dial-provider.json
npx shadcn@latest add https://trungtien-org.github.io/dial-ui/r/rotary-knob.json
npx shadcn@latest add https://trungtien-org.github.io/dial-ui/r/field-recorder.json
```

Import the hardware styles once in your global CSS (`src/index.css`):
```css
@import "./styles/dial/index.css";
```

```tsx
import { DialProvider } from "@/components/ui/dial/dial-provider";
import { RotaryKnob } from "@/components/ui/dial/rotary-knob";
import { FieldRecorder } from "@/components/ui/dial/field-recorder";

export function App() {
  return (
    <DialProvider defaultTheme="rams" defaultMode="light">
      <RotaryKnob label="CUTOFF" defaultValue={64} detents={11} unit="%" />
      <FieldRecorder />
    </DialProvider>
  );
}
```

### 2. Standalone Packages & Offline-Bundled CLI / MCP (`@trungtien-org/dial-ui*`)

> **Distribution status:** `@trungtien-org/dial-ui` and `@trungtien-org/dial-ui-cli` (`v2.2.0`) are currently distributed via GitHub source / local tarball (`npm pack`) and have **not yet been published to `npmjs.org`**.

```bash
git clone https://github.com/trungtien-org/dial-ui.git
cd dial-ui && npm ci && npm run build

# CLI & stdio MCP work standalone from any directory (e.g. /tmp) using bundled dist/assets/:
node packages/cli/dist/index.js list
node packages/cli/dist/index.js add rotary-knob field-recorder oscilloscope-canvas
node packages/cli/dist/index.js skill list
node packages/cli/dist/index.js skill add all
node packages/cli/dist/index.js mcp
```

#### Stdio MCP Client Configuration (`mcp.json`)
```json
{
  "mcpServers": {
    "dial-ui": {
      "command": "node",
      "args": ["/path/to/dial-ui/packages/cli/dist/index.js", "mcp"]
    }
  }
}
```

---

## Development & Verification

```bash
npm install
npm run dev            # Start bilingual showcase at http://localhost:5178
npm run typecheck      # Typecheck packages/ui, packages/cli, apps/web
npm test               # Vitest UI + a11y + contrast + registry + CLI/MCP + coverage tests
npm run build          # Build UI, registry, standalone CLI (with assets) & web app
npm run build:registry # Regenerate /r/*.json, llms.txt, skills mirror, robots.txt & sitemap.xml
```

## License

MIT © 2026 [trungtien-org](https://github.com/trungtien-org)
