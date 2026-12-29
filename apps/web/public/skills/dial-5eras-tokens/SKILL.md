---
name: dial-5eras-tokens
description: Enforce --dial-* CSS tokens across all 5 hardware eras (rams, field, eurorack, avionics, oscilloscope) in Light and Dark modes, and run the automated token audit script.
---

# 5-Era Hardware Tokens & Audit

Use semantic CSS variables (`--dial-bg`, `--dial-surface`, `--dial-fg`, `--dial-accent`, `--dial-border`, `--dial-screen-bg`, `--dial-screen-fg`) so every component transforms seamlessly across all 10 `theme × mode` states.

## Audit Command
```bash
node skills/dial-5eras-tokens/scripts/audit-tokens.mjs packages/ui/src/components
```
