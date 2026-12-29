---
name: dial-ui
description: Build tactile industrial hardware, analog synth, avionics, and oscilloscope interfaces with dial-ui (React 19 + Tailwind CSS v4). Never use pixel-art styling.
---

# dial-ui AI Playbook

`dial-ui` is a React 19 + Tailwind CSS v4 component library inspired by Dieter Rams / Braun, Teenage Engineering Field, 3U Eurorack, Avionics Glass Cockpits, and Tektronix CRT Vector Oscilloscopes.

## Core Invariants
1. Always wrap app roots (or isolated preview boxes with `target="self"`) in `<DialProvider>`.
2. Always style via `--dial-*` tokens and `.dial-chassis`, `.dial-panel`, `.dial-recessed`, `.dial-screen`, `.dial-etched`. Never hardcode hex values for backgrounds or text.
3. Never use pixel-art aesthetics (`image-rendering: pixelated`, stepped pixel borders). `dial-ui` is strictly smooth precision vector geometry.
4. Use `tabular-nums` (`.dial-tabular`) on all numeric instrument readouts.
5. For dangerous or irreversible toggles, prefer `<ToggleGuardSwitch />` over a plain `<Switch />`.

## Quick Install
- Standalone npm: `npm install dial-ui` + `import "dial-ui/styles.css"`
- Registry CLI: `npx @dial-ui/cli init && npx @dial-ui/cli add rotary-knob oscilloscope-canvas`
- MCP Server: `npx @dial-ui/cli mcp`
