# `@dial-ui/cli`

CLI & zero-dependency stdio MCP Server for **`dial-ui`** — Tactile Hardware & Synth UI Library for React 19 + Tailwind CSS v4.

## Usage

```bash
# Configure @dial-ui registry in components.json
npx @dial-ui/cli init

# List all components & tactile hardware blocks
npx @dial-ui/cli list

# Install registry items with automatic dependency resolution
npx @dial-ui/cli add rotary-knob detent-fader toggle-guard-switch oscilloscope-canvas

# Install modular AI skills (dial-*)
npx @dial-ui/cli skill list
npx @dial-ui/cli skill add all

# Start built-in stdio MCP server (JSON-RPC 2.0)
npx @dial-ui/cli mcp
```
