# `@trungtien-org/dial-ui-cli` (`v2.4.0`)

Standalone offline-bundled CLI & zero-dependency stdio MCP Server for **`dial-ui`** — Tactile Hardware & Analog Synth UI Library for React 19 + Tailwind CSS v4.

Bundles all **`114` Registry JSON items**, **`llms.txt`**, and all **`8` modular `dial-*` AI skills** directly inside `dist/assets/` (with automatic remote fallback to `https://trungtien-org.github.io/dial-ui/r/`), so every CLI command and MCP tool works reliably from any directory outside the monorepo (including `/tmp`).

> **Distribution status:** `@trungtien-org/dial-ui-cli` (`v2.4.0`) is currently distributed via **GitHub source / local build (`node packages/cli/dist/index.js`)** and has **not yet been published to `npmjs.org`**. For instant zero-install component installation in any React 19 + Tailwind v4 project, use the `shadcn` Registry URL directly:
>
> ```bash
> npx shadcn@latest add https://trungtien-org.github.io/dial-ui/r/rotary-knob.json
> ```

---

## CLI Commands

```bash
# Check version (2.4.0)
node packages/cli/dist/index.js --version

# Configure @dial-ui registry in components.json
node packages/cli/dist/index.js init

# List all 114 registry items (works offline from any directory)
node packages/cli/dist/index.js list

# Install registry items with automatic dependency resolution
node packages/cli/dist/index.js add rotary-knob detent-fader field-recorder patch-cable-board

# List and install modular AI skills (8 dial-* skills)
node packages/cli/dist/index.js skill list
node packages/cli/dist/index.js skill add all

# Start built-in stdio MCP server (JSON-RPC 2.0, 7 tools + 3 resources)
node packages/cli/dist/index.js mcp
```

## Stdio MCP Server (`mcp.json`)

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

- **7 Tools:** `list_components`, `search_components`, `get_component`, `list_themes_and_tokens`, `list_skills`, `get_skill`, `generate_synth_patch_spec`
- **3 Resources:** `dial-ui://registry`, `dial-ui://themes`, `dial-ui://skills`

## License

MIT © 2026 [trungtien-org](https://github.com/trungtien-org). See [LICENSE](./LICENSE).
