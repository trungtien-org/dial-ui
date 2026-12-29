# Changelog

All notable changes to **`dial-ui`** (`@trungtien-org/dial-ui` & `@trungtien-org/dial-ui-cli`) are documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [2.3.0] — 2026-12-29

### Added
- **Hero Playable Synth Presets & Live Arpeggiator (`HeroStage`)**: 4 quick-switch patch presets (`BRAUN BELL`, `OP-1 LEAD`, `ACID 303`, `CRT DRONE`), a `CHORD` triad harmonic toggle, and a one-click `PLAY ARP` / `STOP ARP` Web Audio arpeggiator synced live to the keybed, `OscilloscopeCanvas`, and stereo `VuMeter`.
- **FieldRecorder Tape Speed Selector (`0.5x / 1x / 1.5x`)**: Real-time tape speed switching modulating motorized aluminum reel RPM, playback tempo, and Web Audio synth pitch, plus a stationary brushed-metal sheen overlay on the platter.
- **PatchCableBoard Drag-to-Patch & Animated CV Pulses**: Drag directly from any output/input jack with a live catenary preview cable (preserving click-to-patch & keyboard accessibility), machined hex-nut 3.5mm jack bushings, and animated CV signal pulses traveling along active cables (respecting `prefers-reduced-motion`).
- **Web Audio Unison Warmth & Polyphonic Chords (`dialAudio`)**: Added subtle detuned unison + sub-octave harmonic options to `playSynthTone` and added `playChordTone` for polyphonic triad voicing.
- **Direct Competitor Study (`docs/competitor-study.md`)**: Field analysis of SynthKit, Audiorective, RetroDeck UI, Ely NSH UI, Omarchy "Less, but Better", yeet/ui, and BuildHop Tactile UI distilled into `dial-ui` v2.3 craft upgrades.

### Changed
- **RotaryKnob Stationary Directional Lighting & Ergonomics**: Separated the machined metallic cylinder (fixed top-left studio highlight, conic brushed-aluminum sheen, fixed lower-right cast shadow) from the independent rotating indicator flute/pip; added major/minor vernier ticks, combined vertical+diagonal pointer drag, and live `FINE` Shift-drag readout.
- **DetentFader Sculpted Cap & Wheel Parity**: Added mouse-wheel scroll control (with `Shift` fine-tune), enhanced deep recessed slot & magnetic detent alignment markers, and upgraded to a dual-bevel concave metallic studio console cap.
- **Flagship Documentation Overhaul (`README.md`, `packages/ui/README.md`, `packages/cli/README.md`)**: Rewrote repository & package READMEs with fresh `v2.3.0` visual showcase screenshots, complete 102-item catalog linked directly to `/docs/:slug`, honest shadcn/GitHub distribution Quick Start, AI-Native CLI/MCP/Skills guide, WCAG AA & quality benchmarks, and the full 7-library `trungtien-org` sister libraries table.

## [2.2.0] — 2026-12-29

### Added
- **`FieldRecorder` block** (`field-recorder`): TP-7 inspired portable tape recorder with motorized spinning aluminum platter, REC/PLAY/STOP transport, 16-segment VU bar, mic gain slider, and playable Web Audio synth memo takes.
- **Playable Landing Synth Instrument** in `HeroStage`: 1-octave tactile synth keyboard playable via pointer/touch or computer keyboard (`A–K` + `W·E·T·Y·U`) driving live Web Audio synthesis, era-adaptive scope traces, and VU meters.
- **Full SPA Router & Dedicated Pages**: `/`, `/components`, `/blocks`, `/docs/:slug` (101+ dedicated component documentation pages with extracted TypeScript props tables, live 5-era switcher, JSX snippets, and one-click shadcn install), `/studios`, `/templates`, `/icons`, `/skills`, `/releases`, and a dedicated 404 route powered by `Hardware404`.
- **SEO & Site Assets**: `favicon.svg`, OpenGraph/Twitter meta tags, `og.png`, `robots.txt`, auto-generated `sitemap.xml`, and GitHub Pages SPA `404.html` redirect.
- **Standalone Offline CLI & MCP Assets**: `packages/cli/dist/assets/` now bundles all `/r/*.json`, `llms.txt`, and modular `skills/` (with remote GitHub Pages fallback), enabling CLI `list`/`add`/`skill`/`mcp` execution from any directory outside the monorepo.
- **Expanded Verification & CI Suite**: WCAG AA token contrast tests, registry integrity tests (0 `../` relative imports, 100% full-URL `registryDependencies`), out-of-repo CLI/MCP tests, and `FieldRecorder`/`RotaryKnob`/`DetentFader` interaction & a11y tests.

### Changed
- **Scoped Package Names & Version Sync**: Migrated workspace packages to `@trungtien-org/dial-ui@2.2.0` and `@trungtien-org/dial-ui-cli@2.2.0`, added `LICENSE` to each package, and read CLI/MCP version dynamically from `package.json`.
- **Honest Primary Install Channel**: Promoted working `npx shadcn@latest add https://trungtien-org.github.io/dial-ui/r/<slug>.json` as the primary installation channel across Hero, Docs, `README.md`, and `llms.txt`, with explicit notice that npmjs.org publishing is pending.
- **100% Real `shadcn` Registry Compatibility**: Converted all `registryDependencies` to full HTTPS URLs, rewrote all relative imports to `@/lib/dial/*` and `@/components/ui/dial/*`, and auto-inferred required npm dependencies (`@base-ui/react`, `class-variance-authority`, `clsx`, `tailwind-merge`).
- **Accessibility & Knowns UI Skills Audit (`knu-*`)**:
  - Synced `<html lang>` dynamically (`en` / `vi`) on language switch.
  - Upgraded accent contrast across all 10 era × mode combinations to pass WCAG AA (≥ 4.68:1).
  - Raised all sub-11px typography to ≥ 11px.
  - Added automatic `prefers-reduced-motion` OS media-query sync in `DialProvider`.
  - Resolved all `knu-surface-theming`, `knu-alignment`, `knu-accessibility`, `knu-data-presentation`, and `knu-motion-choreography` audit findings.
- **Mobile & Era Craft Polish**:
  - `ThemeConsole` and mobile navigation now keep all 5 hardware eras and active selections visible on 390px viewports with zero clipping or horizontal overflow.
  - Moved Eurorack corner mounting screws onto `.dial-card` so inner widgets/LEDs never collide with screws.
  - Adapted `OscilloscopeCanvas`, `RotaryKnob`, and `DetentFader` geometry & screen glass styling across all 5 eras.
  - Added `.dial-btn` chrome to `ActionButton`, `HoldButton`, `Pagination`, and `ToggleGroupItem`.

## [2.1.0] — 2026-12-29

### Changed
- Deep architectural era differentiation across all 5 hardware themes (`rams`, `field`, `eurorack`, `avionics`, `oscilloscope`) with era-morphing card/button/badge/input chrome, 5 distinct live miniature machines in `FiveErasShowcase`, and adaptive top telemetry rail.

## [2.0.0] — 2026-12-28

### Added
- Expanded component catalog to 101 registry items (54 Base UI primitives, 44 hardware/data/AI/SaaS blocks, 71 technical vector icons) with 100% live showcase coverage (`verify-showcase-coverage.mjs`).

## [1.0.0] — 2026-12-28

### Added
- Initial release of `dial-ui`: 5 hardware eras × Light/Dark modes, tactile physics (`RotaryKnob`, `DetentFader`, `PatchCableBoard`, `ToggleGuardSwitch`, `OscilloscopeCanvas`), zero-asset procedural Web Audio engine, registry generator, CLI, stdio MCP server, and 8 modular `dial-*` AI skills.
