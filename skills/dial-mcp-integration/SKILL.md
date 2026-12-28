---
name: dial-mcp-integration
description: Configure the built-in zero-dependency @dial-ui/cli stdio MCP server in AI coding assistants.
---

# dial-ui MCP Server Setup

Add to your MCP config (`mcp.json` / `.claude.json`):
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
Exposed tools: `list_components`, `search_components`, `get_component`, `list_themes_and_tokens`, `list_skills`, `get_skill`, `generate_synth_patch_spec`.
