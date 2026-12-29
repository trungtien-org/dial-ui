# `@trungtien-org/dial-ui-cli` (v2.2.0)

Standalone CLI & zero-dependency stdio MCP Server for **`dial-ui`** — Tactile Hardware & Synth UI Library for React 19 + Tailwind CSS v4.

Ships with bundled offline Registry JSON assets (`102+` items), `llms.txt`, and all 8 modular `dial-*` AI skills inside `dist/assets/` (with automatic fallback to `https://trungtien-org.github.io/dial-ui/r/`).

> Note: `@trungtien-org/dial-ui-cli` is currently distributed via GitHub / local build (`node packages/cli/dist/index.js`) and is not yet published to `npmjs.org`. For zero-install usage in any React + Tailwind v4 project, use the shadcn Registry URL directly:
>
> ```bash
> npx shadcn@latest add https://trungtien-org.github.io/dial-ui/r/rotary-knob.json
> ```

## CLI & MCP Commands

```bash
# Configure @dial-ui registry in components.json
dial-ui init

# List all components & tactile hardware blocks (works offline from anywhere)
dial-ui list

# Install registry items with automatic dependency resolution
dial-ui add rotary-knob detent-fader field-recorder oscilloscope-canvas

# List and install modular AI skills (dial-*)
dial-ui skill list
dial-ui skill add all

# Start built-in stdio MCP server (JSON-RPC 2.0)
dial-ui mcp
```
