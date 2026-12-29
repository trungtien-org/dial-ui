---
name: dial-registry-authoring
description: Scaffold and author new @registry-compatible components and blocks for dial-ui.
---

# Registry Component Authoring

Run the scaffold helper:
```bash
node skills/dial-registry-authoring/scripts/scaffold-item.mjs --name phase-meter --type block
```
Then run `npm run build:registry` to regenerate `apps/web/public/r/*.json` and `apps/web/public/llms.txt`.
