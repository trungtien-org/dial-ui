<div align="center">

# `dial-ui`

**Tactile Hardware, Industrial Design & Analog Synth Component Library for React 19 & Tailwind CSS v4.**

*One unified, accessible React API that morphs seamlessly across **5 iconic physical hardware eras** (`rams`, `field`, `eurorack`, `avionics`, `oscilloscope`) × **Light & Dark modes** — built with smooth precision vector geometry (**zero pixel art**), stationary studio lighting, tactile rotary/catenary/spring physics, zero-asset procedural Web Audio acoustics, 100% real `shadcn` Registry JSON (`118` items: `3` foundation + `66` Base UI & micro-components + `49` hardware & app blocks), standalone offline CLI & stdio MCP Server, and 8 modular AI skills.*

[![Version](https://img.shields.io/badge/version-2.4.0-c73c0e?style=flat-square)](./CHANGELOG.md)
[![CI](https://img.shields.io/github/actions/workflow/status/trungtien-org/dial-ui/ci.yml?branch=main&label=CI&style=flat-square)](https://github.com/trungtien-org/dial-ui/actions/workflows/ci.yml)
[![Pages](https://img.shields.io/github/actions/workflow/status/trungtien-org/dial-ui/pages.yml?branch=main&label=GitHub%20Pages&style=flat-square)](https://trungtien-org.github.io/dial-ui/)
[![Registry](https://img.shields.io/badge/shadcn%20registry-118%20items-181715?style=flat-square)](https://trungtien-org.github.io/dial-ui/r/registry.json)
[![Icons](https://img.shields.io/badge/vector%20icons-71%20SVG-2a669c?style=flat-square)](https://trungtien-org.github.io/dial-ui/icons)
[![React 19](https://img.shields.io/badge/React-19-149eca?style=flat-square)](https://react.dev)
[![Tailwind CSS v4](https://img.shields.io/badge/Tailwind%20CSS-v4-06b6d4?style=flat-square)](https://tailwindcss.com)
[![WCAG AA](https://img.shields.io/badge/WCAG%20AA-10%2F10%20eras-257a49?style=flat-square)](#accessibility--quality-benchmarks)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue?style=flat-square)](./LICENSE)

<br />

**[Live Showcase (EN / VI)](https://trungtien-org.github.io/dial-ui/)** · **[Components (66)](https://trungtien-org.github.io/dial-ui/components)** · **[Hardware & App Blocks (49)](https://trungtien-org.github.io/dial-ui/blocks)** · **[Interactive Studios](https://trungtien-org.github.io/dial-ui/studios)** · **[Full-App Templates](https://trungtien-org.github.io/dial-ui/templates)** · **[71 Icons](https://trungtien-org.github.io/dial-ui/icons)** · **[CLI · MCP · Skills](https://trungtien-org.github.io/dial-ui/skills)** · **[Releases](./CHANGELOG.md)** · **[Registry JSON](https://trungtien-org.github.io/dial-ui/r/registry.json)** · **[llms.txt](https://trungtien-org.github.io/dial-ui/llms.txt)**

<br />

![dial-ui v2.4.0 — Dieter Rams Industrial Light Overview & Playable Synth Bench](./docs/screenshots/rams-light.png)

</div>

---

## Why `dial-ui`?

Most web UI libraries treat every surface as flat glass or generic SaaS cards. **`dial-ui`** brings authentic industrial craft from Dieter Rams' Braun ateliers, Teenage Engineering's CNC aluminum field instruments, 3U Eurorack modular racks, aerospace glass cockpits, and Tektronix P31 CRT oscilloscopes into a single production-grade React 19 + Tailwind CSS v4 system:

- **Stationary directional metallic lighting & precision geometry**: `RotaryKnob` separates stationary top-left studio lighting, conic brushed-aluminum sheen, and lower-right cast shadow from the rotating indicator flute; `DetentFader` pairs a deep recessed slot and calibrated detent ticks with a sculpted dual-bevel concave cap.
- **Playable instrument on first load**: The live Hero bench includes 4 instant patch presets (`BRAUN BELL`, `OP-1 LEAD`, `ACID 303`, `CRT DRONE`), a polyphonic `CHORD` triad mode, a one-click `PLAY ARP` Web Audio arpeggiator, and a 1-octave keyboard (`A–K` + `W·E·T·Y·U`) driving real-time oscilloscope traces and stereo VU meters.
- **Real engineering foundations**: Every interactive base primitive is powered by `@base-ui/react`, validated against WCAG AA contrast across all 10 era × mode pairs, audited to `0` issues across all 6 strict craft checkers (including responsive), and tested with real `npx shadcn@latest add` builds.

> See our direct live field analysis of SynthKit, Audiorective, RetroDeck UI, Ely NSH UI, Omarchy "Less, but Better", yeet/ui, and Tactile UI in **[docs/competitor-study.md](./docs/competitor-study.md)**.

---

## Visual Showcase (`v2.4.0`)

### Five Distinct Physical Hardware Machines (`01–05`) — One Unified API
![dial-ui v2.4.0 — Five Physical Hardware Eras Side-by-Side](./docs/screenshots/five-eras-row.png)

### 12 Tactile Hardware Micro-Components Bench (`v2.4.0`)
![dial-ui v2.4.0 — 12 Tactile Hardware Micro-Components Bench](./docs/screenshots/micro-bench-rams.png)

### Teenage Engineering Field (Dark · Tiếng Việt) — Live `PLAY ARP` & Dual-Trace OLED
![dial-ui v2.3.0 — Field Dark Playable Synth with Live ARP](./docs/screenshots/field-dark-hero-arp.png)

### `FieldRecorder` Block & Dedicated `/docs/:slug` Reference Pages
<table>
  <tr>
    <td><img src="./docs/screenshots/field-dark-recorder.png" alt="FieldRecorder block with motorized aluminum platter and 0.5x/1x/1.5x tape speed" /></td>
    <td><img src="./docs/screenshots/docs-rotary-knob.png" alt="RotaryKnob /docs/rotary-knob page with stationary metallic lighting and live 5-era preview" /></td>
  </tr>
  <tr>
    <td align="center"><code>/docs/field-recorder</code> — Brushed TP-7 platter, <code>0.5x / 1x / 1.5x</code> tape speed, 16-segment VU &amp; synth memo pads</td>
    <td align="center"><code>/docs/rotary-knob</code> — Stationary directional lighting, 5-era isolated preview, extracted TS props &amp; one-click install</td>
  </tr>
</table>

### Interactive Studios & Full-App Templates across Hardware Eras
<table>
  <tr>
    <td><img src="./docs/screenshots/eurorack-dark-synth.png" alt="Eurorack 3U Modular Patch Synth Studio with animated CV signal pulses" /></td>
    <td><img src="./docs/screenshots/avionics-dark-mfd.png" alt="Avionics Glass Cockpit DAW Template with sculpted dual-bevel DetentFader caps" /></td>
  </tr>
  <tr>
    <td align="center"><strong>Eurorack Dark Studio</strong> — Drag-to-patch <code>PatchCableBoard</code> with live CV pulses &amp; dual-trace scope</td>
    <td align="center"><strong>Avionics Dark Template (VI)</strong> — 4-channel DAW with sculpted concave <code>DetentFader</code> &amp; HUD brackets</td>
  </tr>
</table>

### Tektronix CRT Phosphor Vector Lab (Dark · Tiếng Việt)
![dial-ui v2.3.0 — Tektronix P31 CRT Oscilloscope Dark Mode](./docs/screenshots/oscilloscope-dark-daw.png)

---

## 5 Hardware Eras (`<DialProvider>`)

Switch the entire document (`target="root"`) or isolate independent hardware panels (`target="self"`) via `data-dial-theme`, `data-dial-mode`, `data-dial-density`, `data-dial-feel`, and OS-synced `data-dial-reduced-motion`:

| Era (`data-dial-theme`) | Hardware Lineage | Material, Chrome & Acoustic Signature | Light / Dark AA Contrast |
|---|---|---|---|
| **`rams`** | Dieter Rams / Braun 1960s (`SK-4`, `T3`, `ET-66`) | Warm powder-coated matte aluminum, perforated acoustic speaker dot grilles, domed pill ET-66 keycaps, Braun Signal Orange | `5.15:1` / `6.30:1` |
| **`field`** | Teenage Engineering (`OP-1 Field`, `TP-7`, `TX-6`) | Bead-blasted CNC 6061 aluminum slabs, flush pitch-black `#070709` OLED glass, 4 color-coded rotary encoders (Cobalt, Ochre, Silver, Vermilion) | `5.33:1` / `6.95:1` |
| **`eurorack`** | 3U Modular Synth Rack (`VCV` / `Make Noise`) | Horizontal brushed anodized aluminum faceplates, 4 slotted corner mounting screws, machined 3.5mm hex jacks, catenary cords & amber/cyan LEDs | `6.85:1` / `8.65:1` |
| **`avionics`** | Aerospace Glass Cockpit & MFD (`MIL-STD-1553`) | 45° chamfered bezels, glowing HUD corner brackets `[ ]`, flip-up safety toggle guards, NVIS emerald & Master Caution diagonal hazard stripes | `6.32:1` / `10.57:1` |
| **`oscilloscope`** | Tektronix CRT Vector Lab (`465B` / `2465B`) | Curved 16px CRT tube bezels, 10×8 technical graticules, silky antialiased P31 green phosphor beams (**zero pixel art**; Light = daylight bench + dark CRT glass) | `5.93:1` / `14.01:1` |

---

## Quick Start

### 1. Install Directly via `shadcn` Registry JSON (Recommended — Works Immediately)

Every item in `dial-ui` ships as a real, self-contained `shadcn` Registry JSON with full HTTPS `registryDependencies`, standard `@/components/ui/dial/*` & `@/lib/dial/*` import aliases, and complete npm `dependencies`:

```bash
# 1. Install core styles, 5 themes, DialProvider, physics & Web Audio engine
npx shadcn@latest add https://trungtien-org.github.io/dial-ui/r/dial-provider.json

# 2. Add any hardware blocks or Base UI primitives you need
npx shadcn@latest add https://trungtien-org.github.io/dial-ui/r/rotary-knob.json
npx shadcn@latest add https://trungtien-org.github.io/dial-ui/r/detent-fader.json
npx shadcn@latest add https://trungtien-org.github.io/dial-ui/r/field-recorder.json
npx shadcn@latest add https://trungtien-org.github.io/dial-ui/r/patch-cable-board.json
```

Import the hardware stylesheet once in your global CSS (`src/index.css`):

```css
@import "tailwindcss";
@import "./styles/dial/index.css";
```

Use the components in React 19:

```tsx
import * as React from "react";
import { DialProvider } from "@/components/ui/dial/dial-provider";
import { RotaryKnob } from "@/components/ui/dial/rotary-knob";
import { DetentFader } from "@/components/ui/dial/detent-fader";
import { FieldRecorder } from "@/components/ui/dial/field-recorder";

export function SynthBench() {
  const [cutoff, setCutoff] = React.useState(64);
  const [gain, setGain] = React.useState(75);

  return (
    <DialProvider defaultTheme="rams" defaultMode="light" defaultSound>
      <main className="dial-chassis min-h-screen p-8">
        <div className="dial-panel dial-card mx-auto flex max-w-2xl flex-col gap-6 p-6">
          <div className="flex flex-wrap items-center gap-8">
            <RotaryKnob
              label="CUTOFF"
              value={cutoff}
              onValueChange={setCutoff}
              detents={11}
              unit="%"
            />
            <DetentFader
              label="MASTER"
              value={gain}
              onValueChange={setGain}
              detentValue={75}
              unit="%"
            />
          </div>
          <FieldRecorder />
        </div>
      </main>
    </DialProvider>
  );
}
```

### 2. Standalone Workspace Packages (`@trungtien-org/dial-ui` & `@trungtien-org/dial-ui-cli`)

> **Distribution status (transparent notice):** `@trungtien-org/dial-ui` and `@trungtien-org/dial-ui-cli` (`v2.4.0`) are currently distributed via **GitHub source / local tarball (`npm pack`)** and have **not yet been published to `npmjs.org`**. For zero-setup consumption in external apps today, use the live `shadcn` Registry URL above.

```bash
git clone https://github.com/trungtien-org/dial-ui.git
cd dial-ui && npm ci && npm run build

# Pack a local tarball for another project if desired:
npm pack --workspace=packages/ui
```

---

## Complete Catalog (118 Registry Items · 71 Technical Vector Icons)

> **Inventory breakdown:** `118` total registry items = `3` Foundation (`dial-styles` CSS + `dial-provider` + `dial-icons`) + `66` Base UI & tactile micro-components + `49` Hardware & application blocks. Every UI/block item (`117/117`) has a live interactive demo, and all `118` registry items (including `dial-styles`) have direct static HTTP-200 documentation pages at `/docs/<slug>`.

### Foundation Base (3 Items)

| Slug | Title | Summary |
|---|---|---|
| [`dial-styles`](https://trungtien-org.github.io/dial-ui/docs/dial-styles) | Dial Styles & 5 Hardware Themes | Core `--dial-*` tokens, `.dial-chassis`/`.dial-panel`/`.dial-screen`/`.dial-grille`/`.dial-graticule`, 5 eras × Light/Dark |
| [`dial-provider`](https://trungtien-org.github.io/dial-ui/docs/dial-provider) | DialProvider, Physics & Web Audio | Theme/mode/density/feel context, OS `prefers-reduced-motion` sync, `target="self"` scoping, catenary/spring physics & `dialAudio` |
| [`dial-icons`](https://trungtien-org.github.io/dial-ui/docs/dial-icons) | Dial Technical Vector Icons (71) | 71 precision 24×24 geometric technical SVG icons with `DIAL_ICONS` map and category index |

### Signature Tactile Hardware & Synth Blocks (20 Items)

| Slug | Title | Slug | Title |
|---|---|---|---|
| [`rotary-knob`](https://trungtien-org.github.io/dial-ui/docs/rotary-knob) | RotaryKnob *(stationary light + Shift fine-tune)* | [`detent-fader`](https://trungtien-org.github.io/dial-ui/docs/detent-fader) | DetentFader *(concave cap + wheel + detent)* |
| [`field-recorder`](https://trungtien-org.github.io/dial-ui/docs/field-recorder) | FieldRecorder *(TP-7 platter + 0.5x/1x/1.5x)* | [`patch-cable-board`](https://trungtien-org.github.io/dial-ui/docs/patch-cable-board) | PatchCableBoard *(drag-to-patch + CV pulses)* |
| [`xy-pad`](https://trungtien-org.github.io/dial-ui/docs/xy-pad) | XYPad *(2D vector pad + crosshair trail + axis lock)* | [`channel-strip`](https://trungtien-org.github.io/dial-ui/docs/channel-strip) | ChannelStrip *(Trim/Pan + M/S/R + fader + LED)* |
| [`transport-bar`](https://trungtien-org.github.io/dial-ui/docs/transport-bar) | TransportBar *(DAW transport + timecode + Tap BPM)* | [`modulation-matrix`](https://trungtien-org.github.io/dial-ui/docs/modulation-matrix) | ModulationMatrix *(bipolar source→dest routing)* |
| [`oscilloscope-canvas`](https://trungtien-org.github.io/dial-ui/docs/oscilloscope-canvas) | OscilloscopeCanvas *(5-era vector scope)* | [`toggle-guard-switch`](https://trungtien-org.github.io/dial-ui/docs/toggle-guard-switch) | ToggleGuardSwitch *(2-step safety guard)* |
| [`vu-meter`](https://trungtien-org.github.io/dial-ui/docs/vu-meter) | VuMeter *(analog spring needle & stereo LED)* | [`seven-segment-display`](https://trungtien-org.github.io/dial-ui/docs/seven-segment-display) | SevenSegmentDisplay |
| [`step-sequencer`](https://trungtien-org.github.io/dial-ui/docs/step-sequencer) | StepSequencer *(Web Audio 8-step synth)* | [`spectrum-analyzer`](https://trungtien-org.github.io/dial-ui/docs/spectrum-analyzer) | SpectrumAnalyzer |
| [`encoder-bank`](https://trungtien-org.github.io/dial-ui/docs/encoder-bank) | EncoderBank *(OP-1 4-color encoder bay)* | [`hardware-rack`](https://trungtien-org.github.io/dial-ui/docs/hardware-rack) | HardwareRack *(3U faceplate enclosure)* |
| [`led-indicator`](https://trungtien-org.github.io/dial-ui/docs/led-indicator) | LedIndicator | [`annunciator-panel`](https://trungtien-org.github.io/dial-ui/docs/annunciator-panel) | AnnunciatorPanel *(Master Caution grid)* |
| [`dial-pad`](https://trungtien-org.github.io/dial-ui/docs/dial-pad) | DialPad *(ET-66 numeric instrument pad)* | [`theme-console`](https://trungtien-org.github.io/dial-ui/docs/theme-console) | ThemeConsole *(5-era + mode + audio switch)* |

### Accessible Base UI & Tactile Micro-Components (66 Items — `@base-ui/react` + CVA + Tailwind v4)

| Group | Components (linked directly to Live Docs `/docs/<slug>`) |
|---|---|
| **Tactile Hardware Micro-Components (12 · New in v2.4)** | [`segmented-control`](https://trungtien-org.github.io/dial-ui/docs/segmented-control) *(SegmentedSwitch)* · [`number-stepper`](https://trungtien-org.github.io/dial-ui/docs/number-stepper) *(PrecisionStepper)* · [`status-dot`](https://trungtien-org.github.io/dial-ui/docs/status-dot) *(StatusLed)* · [`callout`](https://trungtien-org.github.io/dial-ui/docs/callout) *(TechCallout)* · [`copy-field`](https://trungtien-org.github.io/dial-ui/docs/copy-field) *(CopyField)* · [`inline-edit`](https://trungtien-org.github.io/dial-ui/docs/inline-edit) *(InlineEdit)* · [`avatar-group`](https://trungtien-org.github.io/dial-ui/docs/avatar-group) *(AvatarGroup)* · [`rating`](https://trungtien-org.github.io/dial-ui/docs/rating) *(SignalRating)* · [`sparkline`](https://trungtien-org.github.io/dial-ui/docs/sparkline) *(OscSparkline)* · [`slide-to-confirm`](https://trungtien-org.github.io/dial-ui/docs/slide-to-confirm) *(SafetySlideSwitch)* · [`color-swatch-picker`](https://trungtien-org.github.io/dial-ui/docs/color-swatch-picker) *(ColorSwatchPicker)* · [`empty-state`](https://trungtien-org.github.io/dial-ui/docs/empty-state) *(EmptyState)* |
| **Buttons & Actions (4)** | [`button`](https://trungtien-org.github.io/dial-ui/docs/button) · [`action-button`](https://trungtien-org.github.io/dial-ui/docs/action-button) *(ActionButton & HoldButton)* · [`toggle-group`](https://trungtien-org.github.io/dial-ui/docs/toggle-group) · [`kbd`](https://trungtien-org.github.io/dial-ui/docs/kbd) |
| **Forms & Precision Inputs (17)** | [`input`](https://trungtien-org.github.io/dial-ui/docs/input) · [`input-group`](https://trungtien-org.github.io/dial-ui/docs/input-group) · [`form-field`](https://trungtien-org.github.io/dial-ui/docs/form-field) *(FormField, SearchInput & NumberStepper)* · [`textarea`](https://trungtien-org.github.io/dial-ui/docs/textarea) · [`label`](https://trungtien-org.github.io/dial-ui/docs/label) · [`checkbox`](https://trungtien-org.github.io/dial-ui/docs/checkbox) · [`switch`](https://trungtien-org.github.io/dial-ui/docs/switch) · [`radio-group`](https://trungtien-org.github.io/dial-ui/docs/radio-group) · [`select`](https://trungtien-org.github.io/dial-ui/docs/select) · [`combobox`](https://trungtien-org.github.io/dial-ui/docs/combobox) · [`slider`](https://trungtien-org.github.io/dial-ui/docs/slider) · [`otp-input`](https://trungtien-org.github.io/dial-ui/docs/otp-input) · [`secret-field`](https://trungtien-org.github.io/dial-ui/docs/secret-field) · [`tag-input`](https://trungtien-org.github.io/dial-ui/docs/tag-input) · [`file-dropzone`](https://trungtien-org.github.io/dial-ui/docs/file-dropzone) · [`calendar`](https://trungtien-org.github.io/dial-ui/docs/calendar) · [`date-picker`](https://trungtien-org.github.io/dial-ui/docs/date-picker) |
| **Overlays, Dialogs & Menus (11)** | [`dialog`](https://trungtien-org.github.io/dial-ui/docs/dialog) · [`alert-dialog`](https://trungtien-org.github.io/dial-ui/docs/alert-dialog) · [`drawer`](https://trungtien-org.github.io/dial-ui/docs/drawer) · [`sheet`](https://trungtien-org.github.io/dial-ui/docs/sheet) · [`popover`](https://trungtien-org.github.io/dial-ui/docs/popover) · [`hover-card`](https://trungtien-org.github.io/dial-ui/docs/hover-card) · [`tooltip`](https://trungtien-org.github.io/dial-ui/docs/tooltip) · [`command-menu`](https://trungtien-org.github.io/dial-ui/docs/command-menu) · [`context-menu`](https://trungtien-org.github.io/dial-ui/docs/context-menu) *(ContextMenu & Menubar)* · [`dropdown-menu`](https://trungtien-org.github.io/dial-ui/docs/dropdown-menu) · [`toast`](https://trungtien-org.github.io/dial-ui/docs/toast) |
| **Layout & Navigation (9)** | [`card`](https://trungtien-org.github.io/dial-ui/docs/card) · [`tabs`](https://trungtien-org.github.io/dial-ui/docs/tabs) · [`accordion`](https://trungtien-org.github.io/dial-ui/docs/accordion) · [`collapsible`](https://trungtien-org.github.io/dial-ui/docs/collapsible) · [`breadcrumb`](https://trungtien-org.github.io/dial-ui/docs/breadcrumb) · [`pagination`](https://trungtien-org.github.io/dial-ui/docs/pagination) · [`carousel`](https://trungtien-org.github.io/dial-ui/docs/carousel) · [`resizable`](https://trungtien-org.github.io/dial-ui/docs/resizable) · [`scroll-area`](https://trungtien-org.github.io/dial-ui/docs/scroll-area) |
| **Data Display & Feedback (13)** | [`badge`](https://trungtien-org.github.io/dial-ui/docs/badge) · [`alert`](https://trungtien-org.github.io/dial-ui/docs/alert) · [`announcement-bar`](https://trungtien-org.github.io/dial-ui/docs/announcement-bar) · [`animated-number`](https://trungtien-org.github.io/dial-ui/docs/animated-number) *(AnimatedNumber & Countdown)* · [`progress`](https://trungtien-org.github.io/dial-ui/docs/progress) · [`spinner`](https://trungtien-org.github.io/dial-ui/docs/spinner) · [`skeleton`](https://trungtien-org.github.io/dial-ui/docs/skeleton) · [`avatar`](https://trungtien-org.github.io/dial-ui/docs/avatar) · [`table`](https://trungtien-org.github.io/dial-ui/docs/table) · [`code-block`](https://trungtien-org.github.io/dial-ui/docs/code-block) · [`json-inspector`](https://trungtien-org.github.io/dial-ui/docs/json-inspector) · [`separator`](https://trungtien-org.github.io/dial-ui/docs/separator) · [`layout-primitives`](https://trungtien-org.github.io/dial-ui/docs/layout-primitives) *(AspectRatio & EmptyState)* |

### Hardware-Crafted App, Data/Ops, AI/Dev, Workspace & SaaS Blocks (29 Items)

| Group | Blocks (linked directly to Live Docs `/docs/<slug>`) |
|---|---|
| **Data & Ops (8)** | [`data-table`](https://trungtien-org.github.io/dial-ui/docs/data-table) · [`data-flow`](https://trungtien-org.github.io/dial-ui/docs/data-flow) · [`kanban-board`](https://trungtien-org.github.io/dial-ui/docs/kanban-board) · [`timeline`](https://trungtien-org.github.io/dial-ui/docs/timeline) · [`uptime-heatmap`](https://trungtien-org.github.io/dial-ui/docs/uptime-heatmap) · [`hardware-chart`](https://trungtien-org.github.io/dial-ui/docs/hardware-chart) · [`stat-bar`](https://trungtien-org.github.io/dial-ui/docs/stat-bar) · [`leaderboard`](https://trungtien-org.github.io/dial-ui/docs/leaderboard) |
| **AI & Developer (6)** | [`ai-agent-card`](https://trungtien-org.github.io/dial-ui/docs/ai-agent-card) · [`execution-trace`](https://trungtien-org.github.io/dial-ui/docs/execution-trace) · [`full-chat`](https://trungtien-org.github.io/dial-ui/docs/full-chat) · [`prompt-library`](https://trungtien-org.github.io/dial-ui/docs/prompt-library) · [`hardware-terminal`](https://trungtien-org.github.io/dial-ui/docs/hardware-terminal) · [`notification-center`](https://trungtien-org.github.io/dial-ui/docs/notification-center) |
| **Workspace & Productivity (8)** | [`app-shell`](https://trungtien-org.github.io/dial-ui/docs/app-shell) · [`control-center`](https://trungtien-org.github.io/dial-ui/docs/control-center) · [`focus-timer`](https://trungtien-org.github.io/dial-ui/docs/focus-timer) · [`project-checklist`](https://trungtien-org.github.io/dial-ui/docs/project-checklist) · [`export-panel`](https://trungtien-org.github.io/dial-ui/docs/export-panel) · [`palette-picker`](https://trungtien-org.github.io/dial-ui/docs/palette-picker) · [`audio-deck-player`](https://trungtien-org.github.io/dial-ui/docs/audio-deck-player) · [`questionnaire`](https://trungtien-org.github.io/dial-ui/docs/questionnaire) |
| **SaaS, Marketing & Delight (7)** | [`pricing-table`](https://trungtien-org.github.io/dial-ui/docs/pricing-table) · [`auth-card`](https://trungtien-org.github.io/dial-ui/docs/auth-card) · [`marketing-showcase`](https://trungtien-org.github.io/dial-ui/docs/marketing-showcase) · [`hardware-404`](https://trungtien-org.github.io/dial-ui/docs/hardware-404) · [`weather-instrument`](https://trungtien-org.github.io/dial-ui/docs/weather-instrument) · [`save-slots`](https://trungtien-org.github.io/dial-ui/docs/save-slots) · [`floating-dock`](https://trungtien-org.github.io/dial-ui/docs/floating-dock) *(FloatingDock & FolderDeck)* |

---

## AI-Native Ecosystem (CLI · Stdio MCP · 8 Skills · `llms.txt`)

`dial-ui` is engineered from day one for both human craftspeople and AI coding agents. All registry JSON files (`118` items), `llms.txt`, and `8` modular skills are bundled directly inside `packages/cli/dist/assets/` so the CLI and MCP server run standalone from any directory (including `/tmp`, with automatic GitHub Pages fallback).

### Standalone CLI (`@trungtien-org/dial-ui-cli`)
```bash
node packages/cli/dist/index.js --version                               # 2.4.0
node packages/cli/dist/index.js init                                    # Configure components.json
node packages/cli/dist/index.js list                                    # List all 118 registry items
node packages/cli/dist/index.js add rotary-knob field-recorder          # Install with dependency resolution
node packages/cli/dist/index.js skill list                              # List all 8 modular dial-* skills
node packages/cli/dist/index.js skill add all                           # Install all 8 skills into .agents/skills/
node packages/cli/dist/index.js mcp                                     # Start stdio JSON-RPC 2.0 MCP server
```

### Built-in Zero-Dependency Stdio MCP Server (`7 Tools` · `3 Resources`)
Add `dial-ui` to Claude Code, Cursor, Windsurf, or Antigravity (`mcp.json`):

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

- **7 MCP Tools:** `list_components` · `search_components` · `get_component` · `list_themes_and_tokens` · `list_skills` · `get_skill` · `generate_synth_patch_spec`
- **3 MCP Resources:** `dial-ui://registry` · `dial-ui://themes` · `dial-ui://skills`
- **LLM Context Index:** [`https://trungtien-org.github.io/dial-ui/llms.txt`](https://trungtien-org.github.io/dial-ui/llms.txt)

### 8 Modular AI Skills (`skills/catalog.json`)

| Skill | Kind | Purpose |
|---|---|---|
| `dial-5eras-tokens` | `executable` | 5-era token guidelines + automated hardcoded-color audit script |
| `dial-tactile-knobs` | `playbook` | Ergonomic drag, wheel, Shift fine-tune & ARIA slider patterns for knobs & faders |
| `dial-synth-patching` | `executable` | Deterministic Eurorack patch spec generator for `PatchCableBoard` & `OscilloscopeCanvas` |
| `dial-web-audio-sfx` | `playbook` | Zero-asset procedural SSR-safe Web Audio acoustic synthesis patterns |
| `dial-avionics-guards` | `playbook` | Two-step safety guard interlocks (`ToggleGuardSwitch`) & Master Caution annunciators |
| `dial-bilingual-tech-type` | `playbook` | Crisp EN/VI diacritics & non-jittering `tabular-nums` technical readouts |
| `dial-registry-authoring` | `executable` | `@registry` JSDoc scaffold generator & shadcn JSON verification |
| `dial-mcp-integration` | `playbook` | Stdio MCP server setup for AI coding clients |

---

## Accessibility & Quality Benchmarks

Every release of `dial-ui` is gated by automated unit, registry, accessibility, and browser visual checks:

| Gate | Requirement | Verified Status (`v2.4.0`) |
|---|---|---|
| **WCAG AA Color Contrast** | ≥ `4.5:1` accent & accent-on-surface contrast across all 10 era × mode pairs | **10 / 10 PASS** (min `4.68:1`, up to `14.32:1`, locked in Vitest) |
| **Strict Craft Checkers (6/6)** | Zero issues across `accessibility`, `alignment`, `data-presentation`, `motion-choreography`, `responsive`, `surface-theming` | **6 / 6 PASS (`0` issues across `packages/ui/src` & `apps/web/src`)** |
| **Keyboard & Screen Reader Ergonomics** | `role="slider"`, `role="spinbutton"`, `role="radiogroup"`, `role="status"`, `Arrow`, `Shift+Arrow`, `Home/End`, `aria-modal`, `:focus-visible` ring | **100% PASS** |
| **Motion & Audio Respect** | Auto-sync OS `prefers-reduced-motion`; asymmetric enter/exit; zero audio autoplay on page load | **PASS** |
| **Bilingual EN / VI Typography** | Dynamic `<html lang>`, ≥ `11px` legibility floor, `tabular-nums`, full Vietnamese diacritic support | **PASS** |
| **Live Showcase Coverage** | Every `registry:ui` & `registry:block` item mounted and interactive in `apps/web` | **113 / 113 (100.0%)** |
| **Real `shadcn` Install Smoke Test** | Fresh Vite 6 + React 19 + Tailwind v4 app in `/tmp` → `npx shadcn@latest add` → `tsc --noEmit && vite build` | **PASS (`0` `../` relative imports, 100% full-URL deps)** |
| **Playwright Visual QA (`2x`)** | Desktop `1440×900` + Mobile `390×844` @ `2x`, 10× era/mode matrix, `0` horizontal overflow | **PASS (`1440/1440`, `390/390`)** |

---

## Local Development

Requires **Node.js >= 22** and npm workspaces:

```bash
git clone https://github.com/trungtien-org/dial-ui.git
cd dial-ui
npm install

npm run dev            # Start bilingual EN/VI showcase at http://localhost:5178
npm run typecheck      # Strict TypeScript check across packages/ui, packages/cli, apps/web
npm test               # Vitest UI/a11y/contrast + standalone CLI/MCP + showcase coverage gate
npm run build          # Build packages/ui (ESM/CJS/DTS/CSS), registry, standalone CLI & apps/web
npm run build:registry # Regenerate /r/*.json, llms.txt, skills mirror, robots.txt & sitemap.xml
```

### Monorepo Architecture
```text
dial-ui/
├── packages/ui/       # @trungtien-org/dial-ui — tokens, 5 themes, 66 Base UI & Micro, 45 blocks, 71 icons
├── packages/cli/      # @trungtien-org/dial-ui-cli — offline-bundled CLI & zero-dep stdio MCP server
├── apps/web/          # Bilingual EN/VI SPA showcase, /docs/:slug pages, Studios & Templates
├── scripts/           # build-registry.mjs & verify-showcase-coverage.mjs
├── skills/            # 8 modular dial-* AI skills + catalog.json
└── docs/              # research-and-manifesto.md, competitor-study.md & v2.3.0 screenshots
```

---

## Sister Libraries in `trungtien-org`

`dial-ui` is part of the **`trungtien-org`** open-source family of React 19 + Tailwind CSS v4 tactile & crafted design systems — each exploring a distinct physical or typographic world with dual distribution and AI-native tooling:

| Library | Aesthetic World | 5 Signature Themes / Systems | Live / Repository |
|---|---|---|---|
| **`nibble-ui`** | Retro Pixel Art & 8/16-Bit Consoles | 8-Bit · Game Boy · 16-Bit RPG · Win98 · Neo-Pixel | [GitHub](https://github.com/trungtien-org/nibble-ui) |
| **`dial-ui`** *(this repo)* | **Tactile Hardware & Analog Synths** | **Rams · Field · Eurorack · Avionics · Oscilloscope** | [Live Showcase](https://trungtien-org.github.io/dial-ui/) · [GitHub](https://github.com/trungtien-org/dial-ui) |
| **`folio-ui`** | Print, Paper & Editorial Materiality | Risograph · Broadsheet · Notebook · Blueprint · Zine | [Live Showcase](https://trungtien-org.github.io/folio-ui/) · [GitHub](https://github.com/trungtien-org/folio-ui) |
| **`inkwell-ui`** | Hand-Drawn Ink & Illustrated Media | Ink · Draft · Watercolor · Woodblock · Chalk | [Live Showcase](https://trungtien-org.github.io/inkwell-ui/) · [GitHub](https://github.com/trungtien-org/inkwell-ui) |
| **`prism-ui`** | Optical Glass, Lighting & Ceramic | Liquid Glass · Acrylic · Ceramic · Anodized · Obsidian | [Live Showcase](https://trungtien-org.github.io/prism-ui/) · [GitHub](https://github.com/trungtien-org/prism-ui) |
| **`forma-ui`** | Swiss Graphic, Bauhaus & Kinetic Type | Swiss · Bauhaus · Brutal · TUI · Kinetic Poster | [GitHub](https://github.com/trungtien-org/forma-ui) |
| **`gov-ui`** | Institutional & Public-Service WCAG AAA | 5 Authoritative Institutional Themes (Vietnamese-first) | [GitHub](https://github.com/trungtien-org/gov-ui) |

---

## Contributing

Contributions, hardware era refinements, accessibility improvements, and new tactile instrument blocks are welcome!

1. Fork & branch from `main`.
2. Author new components with a valid `@registry` JSDoc pragma (or scaffold via `skills/dial-registry-authoring/scripts/scaffold-item.mjs`) and register a live demo in `apps/web/src/catalog/`.
3. Verify zero regressions before opening a pull request:
   ```bash
   npm run build && npm run typecheck && npm test && npm run build:registry
   ```
4. Preserve all core invariants: **zero pixel art**, WCAG AA contrast across all 10 theme × mode pairs, SSR-safe Web Audio, and crisp EN/VI typography.

---

## License

MIT © 2026 [trungtien-org](https://github.com/trungtien-org). See [LICENSE](./LICENSE).
