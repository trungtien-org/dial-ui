# dial-ui — Research & Design Manifesto

> **Tactile Hardware, Industrial Design & Analog Synth Component Library for React 19 & Tailwind CSS v4**
> *"Precision is felt before it is measured."*

---

## 1. Research Foundation & Real-World Inspirations

Before writing a single line of CSS or TypeScript, `dial-ui` studied five enduring lineages of physical human-machine interfaces. Rather than copying trademarked skins or falling into kitschy skeuomorphism, we distilled their underlying ergonomic, optical, and acoustic laws into one original, unified component architecture.

### 1.1 Dieter Rams & Braun Industrial Design (1956–1987)
- **Reference artifacts studied:** Braun SK 4 Radiogram (*Schneewittchensarg*, 1956), T3 Pocket Radio (1958), TP 1 Transistor Radio/Phono (1959), and ET66 Calculator (1987).
- **Extracted design laws:**
  - *Achromatic chassis, semantic spot color:* Warm alabaster (`#F2EFE9`), matte graphite, and anodized aluminum carry structural hierarchy. Saturated signal orange (`#E54819`), function yellow (`#E6A817`), and olive/slate accents are reserved strictly for actuation, safety, and operational state.
  - *Mathematical grids & perforated speaker arrays:* Controls sit on strict modular axes; micro-dot perforation grids communicate acoustic presence without ornament.
  - *Convex/concave functional grouping:* From the ET66, button geometry and color subtly differentiate operators, numbers, and destructive/clear actions so fingers learn the layout by muscle memory.
  - *Weniger, aber besser ("Less, but better"):* Every scale tick, hairline divider, and legend exists only if it informs the operator.

### 1.2 Teenage Engineering Field System (OP-1 Field, TP-7, TX-6)
- **Reference artifacts studied:** OP-1 Field portable workstation, TP-7 motorized tape recorder, TX-6 ultra-compact mixer.
- **Extracted design laws:**
  - *Color-coded hardware-to-screen mapping:* Four distinct muted-industrial encoder colors (Cobalt Blue `#2B7DE9`, Ochre `#E8A317`, Slate Grey `#6E7480`, Vermilion `#F2541B`) bind physical rotary controls directly to matching graphical indicators on a flush, deep-black OLED readout—eliminating cognitive friction.
  - *Flush glass-in-aluminum framing:* Bead-blasted silver or matte obsidian chassis paired with ultra-thin hairline borders and high-density, pin-sharp vector readouts.
  - *Functional vector metaphors over heavy 3D realism:* Smooth vector waveforms, precision arcs, and geometric needles communicate live DSP state instantaneously.

### 1.3 Modular Eurorack & Modern Audio Craft (Doepfer, Mutable Instruments, VCV Rack, FabFilter)
- **Reference artifacts studied:** 3U Eurorack hardware faceplates, VCV Rack virtual modular patching, FabFilter Pro-Q/Pro-C workflow ergonomics.
- **Extracted design laws:**
  - *Faceplate grammar:* Brushed aluminum or matte black anodized rails, 4-corner hex mounting screws, recessed 3.5mm hex-nut patch jacks, and silkscreened signal-flow legends.
  - *Detents & micro-editing:* Rotary encoders and console faders support discrete detent stops alongside continuous sweeps, plus `Shift`-drag precision attenuation and double-click return-to-default.
  - *Catenary cable physics:* Real patch cords hang under gravity along a hyperbolic cosine catenary curve (`y = a cosh(x / a)`), gently sagging and swaying rather than snapping into stiff straight lines.
  - *FabFilter clarity:* Dark, calm instrument surfaces where active parameter arcs, peak-hold LEDs, and dynamic response curves stay legible under intense session workloads.

### 1.4 Avionics Glass Cockpit & Multi-Function Displays (MFD)
- **Reference artifacts studied:** Flight-deck MFD symbology, Night Vision Imaging System (NVIS) cockpit illumination, guarded toggle panels, and Master Caution annunciator grids.
- **Extracted design laws:**
  - *Two-step guarded actuation:* Irreversible or safety-critical actions (arming tools, deploying releases, disconnecting power buses) require lifting a spring-loaded hazard-striped toggle guard before throwing the heavy bat-handle switch beneath.
  - *Immediate semantic coding:* Emerald/cyan for nominal operational status, amber for caution/advisory, crimson for warning/critical.
  - *Glove-friendly spatial separation & tabular readouts:* Generous hit targets, high contrast in both daylight cockpit grey and dark NVIS modes, and strict `tabular-nums` alignment so digits never jitter during telemetry updates.

### 1.5 Tektronix Analog Oscilloscopes (465B / 2465B CRT Phosphor)
- **Reference artifacts studied:** Tektronix laboratory oscilloscopes, P31 green phosphor CRTs, and edge-lit 10×8 technical graticules.
- **Extracted design laws:**
  - *Smooth vector phosphor traces (explicitly NOT pixel art):* High-DPI antialiased canvas beams with subtle persistence decay and radial phosphor bloom—evoking electron beams sweeping glass rather than stepped low-res grids.
  - *Precision measurement graticules:* 10 horizontal × 8 vertical major divisions with finely calibrated center-axis sub-ticks allow immediate quantitative reading of frequency, amplitude, and phase.

### 1.6 Procedural Web Audio Tactile Synthesis
- Physical controls feel alive because of *micro-acoustics* as much as visuals. Rather than bundling MP3/WAV files (which bloat bundles and break offline/SSR), `dial-ui` synthesizes tactile hardware sounds procedurally via the Web Audio API:
  - **Rotary Detent Click:** 12–15ms bandpass-filtered white noise transient (1100–1800 Hz, Q=3.0) layered with a damped low-frequency sine body thunk (160–240 Hz exponential decay).
  - **Toggle Switch & Safety Guard:** Dual-transient mechanical spring lift + heavy relay clack with pitch differentiation between `ON` and `OFF`.
  - **3.5mm Patch Jack:** Insertion double-click (tip contact + sleeve lock) and crisp extraction pop.
  - **Zero-asset, SSR-safe, opt-in & respectful:** Lazy `AudioContext` unlock on user gesture, instant mute toggle in `<DialProvider>`, and automatic compliance with `reducedMotion`.

### 1.7 Bilingual Vietnamese & English Technical Typography
- Technical UIs often fail Vietnamese typography when monospace or display fonts lack proper stacked diacritic anchors (`ế`, `ặ`, `ữ`, `ộ`, `ỳ`, `Đ`).
- We verified and standardized on fonts with complete Latin Extended + Vietnamese glyph tables:
  - **Display:** `Space Grotesk` / `IBM Plex Sans`
  - **Body:** `Inter` / `IBM Plex Sans`
  - **Technical / Readouts / Code:** `JetBrains Mono` / `IBM Plex Mono`
- Every readout enforces `font-variant-numeric: tabular-nums` and generous line-height (`1.45–1.6`) so Vietnamese diacritics never clip against bezels or anodized frames.

---

## 2. Original Design Principles of `dial-ui`

1. **One Unified API, Five Hardware Worlds:** A developer writes `<RotaryKnob />`, `<ToggleGuardSwitch />`, `<Card />`, or `<Button />` once. Setting `data-dial-theme` (`rams | field | eurorack | avionics | oscilloscope`) and `data-dial-mode` (`light | dark`) transforms chassis materials, border bevels, lighting, scale ticks, and semantic accents without changing component markup.
2. **Smooth Precision Vector, Zero Pixelation:** `dial-ui` is an industrial instrument library. Curves are continuous SVG arcs and HiDPI Canvas beams; textures are subtle brushed anodized metal, speaker perforations, and graticule grids—never pixel art.
3. **Real Tactile Physics & Accessibility Together:** Every signature control works seamlessly with pointer drag, scroll wheel, touch, and full keyboard navigation (`Arrow`, `PageUp/Down`, `Home/End`, `Shift` fine-tune, `Space/Enter`), backed by `@base-ui/react` and proper ARIA roles (`slider`, `switch`, `dialog`, `tabs`, `menu`).
4. **Dual Distribution & AI-Native First:** Equally ergonomic as an instant `npm install dial-ui` package or copied source files via shadcn-compatible Registry JSON (`/r/*.json`), `@dial-ui/cli`, built-in stdio MCP server, `llms.txt`, and modular `dial-*` AI skills.
5. **Dual-Mode Contrast Discipline:** Every one of the 10 theme × mode combinations (`5 eras × Light/Dark`) is engineered for strong text readability (WCAG AA+ contrast on foreground text, labels, and active readouts).

---

## 3. Token Architecture (`--dial-*`)

All styling flows through semantic CSS variables scoped on `[data-dial-theme]` and `[data-dial-mode]`:
- **Surfaces:** `--dial-bg`, `--dial-surface`, `--dial-surface-elevated`, `--dial-recessed`, `--dial-screen-bg`, `--dial-screen-fg`
- **Ink & Hairlines:** `--dial-fg`, `--dial-muted`, `--dial-border`, `--dial-border-strong`
- **Accents & Semantics:** `--dial-accent`, `--dial-accent-fg`, `--dial-accent-2`, `--dial-accent-3`, `--dial-accent-4`, `--dial-success`, `--dial-warning`, `--dial-danger`, `--dial-info`
- **Physical Lighting & Geometry:** `--dial-radius`, `--dial-radius-sm`, `--dial-radius-lg`, `--dial-shadow`, `--dial-shadow-inset`, `--dial-glow`, `--dial-bevel-light`, `--dial-bevel-dark`
- **Typography:** `--dial-font-display`, `--dial-font-body`, `--dial-font-mono`
- **Shared Primitive Classes:** `.dial-chassis`, `.dial-panel`, `.dial-recessed`, `.dial-screen`, `.dial-bezel`, `.dial-etched`, `.dial-grille`, `.dial-graticule`, `.dial-tactile`
